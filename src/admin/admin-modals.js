/* ==========================================================================
   ADMIN MODALS — Gallery picker, JSON Backup/Import & Change Password modals
   Tách riêng khỏi admin.page.js để giảm kích thước file điều phối chính.
   ========================================================================== */
(function (root) {
  'use strict';

  function createModalsController(ctx) {
    var Schema = ctx.Schema;
    var Store = ctx.Store;
    var Auth = ctx.Auth;
    var state = ctx.state;
    var galleryModal = ctx.galleryModal;
    var galleryGrid = ctx.galleryGrid;
    var backupModal = ctx.backupModal;
    var openBackupBtn = ctx.openBackupBtn;
    var exportJsonBtn = ctx.exportJsonBtn;
    var importJsonInput = ctx.importJsonInput;
    var backupAlert = ctx.backupAlert;
    var passModal = ctx.passModal;
    var openPassBtn = ctx.openPassBtn;
    var passForm = ctx.passForm;
    var passAlert = ctx.passAlert;
    var examModal = ctx.examModal;
    var renderEditor = ctx.renderEditor;
    var renderDashboard = ctx.renderDashboard;
    var updateSaveBar = ctx.updateSaveBar;
    var showToast = ctx.showToast;

    function closeAllModals() {
      if (galleryModal) galleryModal.hidden = true;
      if (backupModal) backupModal.hidden = true;
      if (passModal) passModal.hidden = true;
      if (examModal) examModal.hidden = true;
      state.galleryTargetKey = null;
    }

    function openGalleryModal(slotKey) {
      state.galleryTargetKey = slotKey;
      galleryGrid.textContent = '';

      for (var i = 0; i < Schema.GALLERY_IMAGES.length; i++) {
        var imgInfo = Schema.GALLERY_IMAGES[i];
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'adm-gallery-item';

        var thumb = document.createElement('img');
        thumb.src = imgInfo.path;
        thumb.alt = imgInfo.label;
        thumb.loading = 'lazy';

        var lbl = document.createElement('span');
        lbl.className = 'adm-gallery-label';
        lbl.textContent = imgInfo.label;

        btn.appendChild(thumb);
        btn.appendChild(lbl);
        btn.addEventListener(
          'click',
          (function (chosenPath) {
            return function () {
              if (state.galleryTargetKey) {
                state.draftValues[state.galleryTargetKey] = chosenPath;
                delete state.fieldErrors[state.galleryTargetKey];
                closeAllModals();
                renderEditor();
                updateSaveBar();
                showToast('Đã chọn ảnh từ kho cv/. Nhấn Lưu thay đổi để áp dụng.');
              }
            };
          })(imgInfo.path)
        );

        galleryGrid.appendChild(btn);
      }

      galleryModal.hidden = false;
    }

    /* Backup Modal */
    if (openBackupBtn) {
      openBackupBtn.addEventListener('click', function () {
        backupAlert.hidden = true;
        backupModal.hidden = false;
      });
    }

    if (exportJsonBtn) {
      exportJsonBtn.addEventListener('click', function () {
        var payload = Store.exportPayload();
        var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'canh-cam-cms-backup.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Đã tải xuống tệp sao lưu JSON.');
      });
    }

    if (importJsonInput) {
      importJsonInput.addEventListener('change', function () {
        var file = importJsonInput.files && importJsonInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function (ev) {
          importJsonInput.value = '';
          var res = Store.importPayload(String(ev.target.result || ''));
          if (!res.ok) {
            backupAlert.className = 'adm-alert adm-alert-error';
            backupAlert.textContent = res.error;
            backupAlert.hidden = false;
            return;
          }
          state.savedOverrides = Store.loadAll();
          state.draftValues = {};
          state.fieldErrors = {};
          renderDashboard();
          backupAlert.className = 'adm-alert adm-alert-success';
          backupAlert.textContent =
            'Đã khôi phục ' +
            res.importedCount +
            ' mục nội dung hợp lệ.' +
            (res.rejectedKeys.length ? ' (Đã bỏ qua ' + res.rejectedKeys.length + ' khóa không hợp lệ.)' : '');
          backupAlert.hidden = false;
        };
        reader.readAsText(file, 'utf-8');
      });
    }

    /* Change Password Modal */
    if (openPassBtn) {
      openPassBtn.addEventListener('click', function () {
        passAlert.hidden = true;
        passForm.reset();
        passModal.hidden = false;
      });
    }

    if (passForm) {
      passForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var cur = document.getElementById('admCurrentPass').value;
        var next = document.getElementById('admNewPass').value;
        var conf = document.getElementById('admConfirmPass').value;
        var res = Auth.changePassword(cur, next, conf);
        if (!res.ok) {
          passAlert.className = 'adm-alert adm-alert-error';
          passAlert.textContent = res.error;
          passAlert.hidden = false;
          return;
        }
        passForm.reset();
        passAlert.className = 'adm-alert adm-alert-success';
        passAlert.textContent = 'Đổi mật khẩu quản trị thành công!';
        passAlert.hidden = false;
        showToast('Đã cập nhật mật khẩu quản trị mới.');
      });
    }

    /* Close buttons, Backdrop click & Escape key */
    var closeBtns = document.querySelectorAll('[data-close-modal]');
    for (var c = 0; c < closeBtns.length; c++) {
      closeBtns[c].addEventListener('click', closeAllModals);
    }

    var backdrops = document.querySelectorAll('.adm-modal-backdrop');
    for (var b = 0; b < backdrops.length; b++) {
      backdrops[b].addEventListener('click', function (ev) {
        if (ev.target === this) closeAllModals();
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeAllModals();
    });

    return { openGalleryModal: openGalleryModal, closeAllModals: closeAllModals };
  }

  root.SiteCMS = root.SiteCMS || {};
  root.SiteCMS.AdminPanels = root.SiteCMS.AdminPanels || {};
  root.SiteCMS.AdminPanels.createModalsController = createModalsController;
})(typeof window !== 'undefined' ? window : globalThis);
