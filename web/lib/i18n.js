const catalogs = { ko: require('../locales/ko.json'), es: require('../locales/es.json'), en: require('../locales/en.json'), pt: require('../locales/pt.json'), uk: require('../locales/uk.json') };
const locales = { ko: 'ko-KR', es: 'es-ES', en: 'en-US', pt: 'pt-BR', uk: 'uk-UA' };
function translator(language) {
  const catalog = catalogs[language] || catalogs.es;
  return (value) => {
    if (value == null) return '';
    const text = String(value);
    const key = text.replace(/\s+/g, ' ').trim();
    return Object.hasOwn(catalog, key) ? catalog[key] : text;
  };
}
function resolveLanguage(req, defaultLanguage) {
  return 'ko';
}
function registerCatalogs(app) {
  app.get('/locales/:language.js', (req, res) => {
    if (!Object.hasOwn(catalogs, req.params.language)) return res.sendStatus(404);
    res.type('application/javascript').set('Cache-Control', 'no-cache').send(`window.MuText.catalog = ${JSON.stringify(catalogs[req.params.language]).replace(/</g, '\\u003c')};`);
  });
}
module.exports = { translator, locales, registerCatalogs, resolveLanguage };
