'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');

const STATE_DIR = process.env.MU_UPDATE_STATE_DIR
  || '/run/mu-update-state';

async function readJson(filename) {
  const file = path.join(STATE_DIR, filename);

  const stat = await fs.stat(file);

  if (stat.size > 4 * 1024 * 1024) {
    throw new Error('Update status file too large');
  }

  const text = await fs.readFile(file, 'utf8');

  return JSON.parse(text);
}

async function getUpdateStatus() {
  const status = await readJson(
    'update-status.json'
  );

  const installed = await readJson(
    'installed-version.json'
  );

  if (status.schema_version !== 1) {
    throw new Error('Unsupported status schema');
  }

  const release = status.latest_release;

  const lastSuccess = Date.parse(
    status.last_success_at || ''
  );

  const age = Number.isFinite(lastSuccess)
    ? Date.now() - lastSuccess
    : Infinity;

  const stale = age > 26 * 60 * 60 * 1000;

  const consistent =
    installed.upstream_version ===
      status.installed_version &&
    installed.custom_version ===
      status.installed_custom;

  return {
    ok: true,

    installed: {
      version: installed.upstream_version,
      custom: installed.custom_version
    },

    development: {
      version: status.development_version,
      upstream: status.development_upstream,
      buildStatus:
        status.development_build_status,
      testStatus:
        status.development_test_status,
      deploymentStatus:
        status.deployment_status
    },

    latest: release ? {
      version: release.version,
      tag: release.tag,
      title: release.title,
      publishedAt: release.published_at,
      releaseNotes:
        String(release.release_notes || '')
    } : null,

    check: {
      status: status.check_status,
      lastCheckedAt: status.last_checked_at,
      lastSuccessAt: status.last_success_at,
      stale,
      consistent
    },

    serverRunning: status.server_running === true,
    serverStatusAsOf: status.last_checked_at,

    updateAvailable:
      consistent &&
      !stale &&
      status.check_status === 'SUCCESS'
        ? status.update_available === true
        : null,

    developmentUpdateAvailable:
      consistent &&
      !stale &&
      status.check_status === 'SUCCESS'
        ? status.development_update_available === true
        : null,

    automaticInstall: false,
    updateActionEnabled: false
  };
}

function registerSystemUpdateRoutes(
  app,
  requireAdmin
) {
  if (typeof requireAdmin !== 'function') {
    throw new Error(
      'Admin authentication middleware is required'
    );
  }

  app.get(
    '/admin/api/system-update/status',
    requireAdmin,
    async (req, res) => {

      res.set(
        'Cache-Control',
        'no-store'
      );

      try {
        const status = await getUpdateStatus();

        return res.json(status);

      } catch (err) {

        console.error(
          '[system-update]',
          err.message
        );

        return res.status(503).json({
          ok: false,
          error:
            '업데이트 상태 정보를 읽을 수 없습니다.'
        });
      }
    }
  );
}

module.exports = {
  getUpdateStatus,
  registerSystemUpdateRoutes
};
