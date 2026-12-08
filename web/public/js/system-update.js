'use strict';

(function () {

  const el = id =>
    document.getElementById(id);

  const labels = {
    PENDING: '대기 중',
    SUCCESS: '정상',
    FAILED: '실패',
    NOT_DEPLOYED: '미배포',
    CHECKING: '확인 중',
    RUNNING: '진행 중',
    PASSED: '검증 완료',
    COMPLETED: '완료'
  };

  function put(id, value) {
    const node = el(id);

    if (node) {
      node.textContent =
        value === null ||
        value === undefined
          ? '-'
          : String(value);
    }
  }

  function formatDate(value) {

    if (!value) return '-';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '-';
    }

    return date.toLocaleString('ko-KR', {
      timeZone: 'Asia/Seoul'
    });
  }

  function label(value) {
    return labels[value] || value || '-';
  }

  async function refreshStatus() {

    try {

      const response = await fetch(
        '/admin/api/system-update/status',
        {
          credentials: 'same-origin',
          cache: 'no-store',
          headers: {
            Accept: 'application/json'
          }
        }
      );

      if (!response.ok) {
        throw new Error(
          'HTTP ' + response.status
        );
      }

      const data = await response.json();

      if (!data.ok) {
        throw new Error('Invalid status');
      }

      put('mu-update-installed',
          data.installed.version);

      put('mu-update-custom',
          data.installed.custom);

      put('mu-update-latest',
          data.latest?.version);

      put('mu-update-development',
          data.development.version);

      put('mu-update-build',
          label(data.development.buildStatus));

      put('mu-update-test',
          label(data.development.testStatus));

      put('mu-update-deployment',
          label(data.development.deploymentStatus));

      put('mu-update-checked',
          formatDate(data.check.lastCheckedAt));

      put('mu-update-check-status',
          label(data.check.status));

      put('mu-update-published',
          formatDate(data.latest?.publishedAt));

      put('mu-update-server',
          data.serverRunning
            ? '실행 중'
            : '종료됨');

      put('mu-update-server-asof',
          formatDate(data.serverStatusAsOf));

      put(
        'mu-update-notes',
        data.latest?.releaseNotes ||
          '등록된 공식 변경사항이 없습니다.'
      );

      if (!data.check.consistent) {

        put('mu-update-message',
            '설치 버전 정보가 일치하지 않습니다.');

      } else if (
        data.check.stale ||
        data.check.status !== 'SUCCESS'
      ) {

        put('mu-update-message',
            '최신 버전 정보를 다시 확인해야 합니다.');

      } else if (data.updateAvailable) {

        put('mu-update-message',
            '신규 공식 버전이 있습니다.');

      } else {

        put('mu-update-message',
            '현재 설치 버전이 최신 버전입니다.');

      }

      put('mu-update-error', '');

    } catch (error) {

      put(
        'mu-update-error',
        '버전 정보를 불러오지 못했습니다.'
      );

      put(
        'mu-update-message',
        '상태 확인 불가'
      );

    }
  }

  const refresh = el('mu-update-refresh');

  if (refresh) {
    refresh.addEventListener(
      'click',
      refreshStatus
    );
  }

  refreshStatus();

  window.setInterval(
    refreshStatus,
    60000
  );

})();
