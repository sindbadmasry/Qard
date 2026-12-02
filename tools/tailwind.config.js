// يُستخدم مع tools/build-css.sh — الأساس (preflight) معطّل لأن index.html له تنسيقاته الأساسية الخاصة
module.exports = {
  content: ['./index.html'],
  corePlugins: { preflight: false },
};
