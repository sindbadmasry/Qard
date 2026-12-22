/**
 * الأقساط والقروض — الحفظ الأونلاين على Google Drive
 * ------------------------------------------------------------
 * طريقة التركيب (مرة واحدة فقط):
 * 1) افتح https://script.google.com وسجّل بحساب جوجل الذي تريد الحفظ عليه.
 * 2) New project (مشروع جديد) ← امسح الكود الموجود والصق هذا الملف بالكامل ← احفظ.
 * 3) Deploy (نشر) ← New deployment ← اختر النوع Web app:
 *      Execute as (التنفيذ باسم): Me (أنا)
 *      Who has access (من لديه حق الوصول): Anyone (أي شخص)
 *    ← Deploy ← وافق على الصلاحيات (Advanced ← Go to … ← Allow).
 * 4) انسخ رابط Web app (ينتهي بـ /exec) والصقه في التطبيق: الإعدادات ← الحفظ الأونلاين.
 *
 * الأمان: أول جهاز يتصل بالرابط يسجّل مفتاحاً سرياً، ولا يقبل الرابط أي طلب بعدها إلا بنفس المفتاح.
 * لربط جهاز آخر استخدم «نسخ رمز الربط» من التطبيق.
 * لو ضاع المفتاح (هاتف جديد مثلاً): اختر الدالة resetKey من الشريط بالأعلى واضغط Run ▶ ثم اربط من جديد.
 * النسخ تُحفظ في مجلد «نسخ الأقساط والقروض» على Drive: ملف لكل يوم، ويُحتفظ بآخر 60 يوماً.
 */

const FOLDER_NAME = 'نسخ الأقساط والقروض';
const KEEP_DAYS = 60;

function doGet() {
  return out_({ ok: true, app: 'qard-drive', msg: 'الرابط يعمل ✅ — الصقه في التطبيق' });
}

function doPost(e) {
  try {
    const r = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const props = PropertiesService.getScriptProperties();
    let key = props.getProperty('KEY');
    if (!r.key || String(r.key).length < 16) return out_({ ok: false, error: 'طلب غير صالح' });
    if (!key) { props.setProperty('KEY', String(r.key)); key = String(r.key); }
    if (String(r.key) !== key) return out_({ ok: false, auth: true, error: 'هذا الرابط مربوط بجهاز آخر. استخدم «رمز الربط» من الجهاز الأول، أو شغّل الدالة resetKey من محرر السكريبت.' });

    const folder = folder_();
    switch (r.action) {
      case 'ping':
        return out_({ ok: true, email: Session.getEffectiveUser().getEmail(), folderUrl: folder.getUrl() });
      case 'save': {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date || '') || typeof r.data !== 'string') return out_({ ok: false, error: 'بيانات غير صالحة' });
        JSON.parse(r.data); // تأكد أن النسخة سليمة قبل الحفظ
        const name = 'qard-backup-' + r.date + '.json';
        const it = folder.getFilesByName(name);
        let file;
        if (it.hasNext()) { file = it.next(); file.setContent(r.data); }
        else file = folder.createFile(name, r.data, 'application/json');
        prune_(folder);
        return out_({ ok: true, name: name, size: file.getSize(), at: new Date().toISOString() });
      }
      case 'list':
        return out_({ ok: true, files: files_(folder).map(f => ({ id: f.getId(), name: f.getName(), at: f.getLastUpdated().toISOString(), size: f.getSize() })) });
      case 'get': {
        const f = files_(folder).filter(x => x.getId() === r.id)[0];
        if (!f) return out_({ ok: false, error: 'الملف غير موجود' });
        return out_({ ok: true, name: f.getName(), data: f.getBlob().getDataAsString('UTF-8') });
      }
      default:
        return out_({ ok: false, error: 'عملية غير معروفة' });
    }
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

/** شغّلها يدوياً من المحرر لو تريد ربط الرابط بجهاز جديد */
function resetKey() {
  PropertiesService.getScriptProperties().deleteProperty('KEY');
  Logger.log('تم مسح المفتاح — أول جهاز يتصل الآن سيُربط بالرابط');
}

function folder_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function files_(folder) {
  const list = [];
  const it = folder.getFiles();
  while (it.hasNext()) { const f = it.next(); if (/^qard-backup-.*\.json$/.test(f.getName())) list.push(f); }
  return list.sort((a, b) => b.getName().localeCompare(a.getName()));
}

function prune_(folder) {
  files_(folder).slice(KEEP_DAYS).forEach(f => f.setTrashed(true));
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
