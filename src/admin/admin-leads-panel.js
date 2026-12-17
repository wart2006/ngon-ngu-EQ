/* ==========================================================================
   ADMIN LEADS PANEL — Quản lý hộp thư khách hàng đăng ký tư vấn
   Tách riêng khỏi admin.page.js để giảm độ phức tạp và dễ bảo trì.
   ========================================================================== */
(function (root) {
  'use strict';

  function formatLeadDate(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleString('vi-VN', { hour12: false });
    } catch (_) {
      return String(iso || '');
    }
  }

  function renderLeadsInbox(ctx) {
    var leadsViewEl = ctx.leadsViewEl;
    var Leads = ctx.Leads;
    var state = ctx.state;
    var renderDashboard = ctx.renderDashboard;
    var showToast = ctx.showToast;

    if (!leadsViewEl || !Leads) return;
    leadsViewEl.textContent = '';

    var allLeads = Leads.listLeads();
    var filtered = allLeads.filter(function (item) {
      if (state.leadStatusFilter === 'new') return item.status !== 'contacted';
      if (state.leadStatusFilter === 'contacted') return item.status === 'contacted';
      return true;
    });

    /* Header Card */
    var header = document.createElement('div');
    header.className = 'adm-page-header';
    header.style.marginBottom = '16px';

    var topRow = document.createElement('div');
    topRow.className = 'adm-page-header-top';

    var titleWrap = document.createElement('div');
    var h1 = document.createElement('h1');
    h1.className = 'adm-page-heading';
    h1.textContent = 'Danh sách đăng ký tư vấn';
    var desc = document.createElement('p');
    desc.className = 'adm-page-desc';
    desc.textContent = 'Tự động tổng hợp mọi yêu cầu từ form Trang chủ, Liên hệ và Chi tiết giáo viên.';
    titleWrap.append(h1, desc);

    var actions = document.createElement('div');
    actions.className = 'adm-page-actions';

    var csvBtn = document.createElement('button');
    csvBtn.type = 'button';
    csvBtn.className = 'adm-btn adm-btn-navy adm-btn-sm';
    csvBtn.textContent = 'Xuất CSV (Excel)';
    csvBtn.disabled = allLeads.length === 0;
    csvBtn.addEventListener('click', function () {
      var csv = Leads.exportCsv();
      var blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'dang-ky-tu-van-canh-cam.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Đã tải xuống file CSV danh sách đăng ký tư vấn.');
    });

    var refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'adm-btn adm-btn-secondary adm-btn-sm';
    refreshBtn.textContent = 'Làm mới';
    refreshBtn.addEventListener('click', function () {
      renderDashboard();
      showToast('Đã làm mới danh sách đăng ký tư vấn.');
    });

    actions.append(csvBtn, refreshBtn);
    topRow.append(titleWrap, actions);
    header.appendChild(topRow);

    /* Filter Pills */
    var toolbar = document.createElement('div');
    toolbar.className = 'adm-toolbar';
    var pills = document.createElement('div');
    pills.className = 'adm-filter-pills';
    [
      { id: 'all', label: 'Tất cả (' + allLeads.length + ')' },
      { id: 'new', label: 'Chưa liên hệ (' + Leads.countNewLeads() + ')' },
      { id: 'contacted', label: 'Đã liên hệ (' + (allLeads.length - Leads.countNewLeads()) + ')' }
    ].forEach(function (f) {
      var pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.className = 'adm-pill' + (state.leadStatusFilter === f.id ? ' is-active' : '');
      pBtn.textContent = f.label;
      pBtn.addEventListener('click', function () {
        state.leadStatusFilter = f.id;
        renderLeadsInbox(ctx);
      });
      pills.appendChild(pBtn);
    });
    toolbar.appendChild(pills);
    header.appendChild(toolbar);
    leadsViewEl.appendChild(header);

    if (filtered.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'adm-empty';
      var p1 = document.createElement('p');
      p1.style.cssText = 'margin:0 0 6px;font-weight:700;color:#0d3b66;';
      p1.textContent = 'Chưa có yêu cầu đăng ký tư vấn nào trong mục này.';
      var p2 = document.createElement('p');
      p2.style.cssText = 'margin:0;font-size:0.86rem;';
      p2.textContent =
        'Khi phụ huynh gửi biểu mẫu trên Trang chủ, trang Liên hệ hoặc trang Chi tiết giáo viên, thông tin sẽ xuất hiện ngay tại đây.';
      empty.append(p1, p2);
      leadsViewEl.appendChild(empty);
      return;
    }

    var listWrap = document.createElement('div');
    listWrap.className = 'adm-leads-list';

    filtered.forEach(function (item) {
      var isContacted = item.status === 'contacted';
      var card = document.createElement('article');
      card.className = 'adm-lead-card' + (isContacted ? '' : ' is-new');

      var top = document.createElement('div');
      top.className = 'adm-lead-top';

      var left = document.createElement('div');
      left.style.display = 'flex';
      left.style.alignItems = 'center';
      left.style.gap = '10px';
      left.style.flexWrap = 'wrap';

      var nameEl = document.createElement('h3');
      nameEl.className = 'adm-lead-name';
      nameEl.textContent = item.fullName;

      var statusEl = document.createElement('span');
      statusEl.className = 'adm-status-pill ' + (isContacted ? 'is-contacted' : 'is-new');
      statusEl.textContent = isContacted ? 'Đã liên hệ' : 'Chưa liên hệ';

      var codeEl = document.createElement('span');
      codeEl.className = 'adm-page-count';
      codeEl.textContent = item.code || '';

      left.append(nameEl, statusEl, codeEl);

      var cardActs = document.createElement('div');
      cardActs.className = 'adm-lead-actions';

      var toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'adm-btn adm-btn-secondary adm-btn-sm';
      toggleBtn.textContent = isContacted ? 'Đánh dấu chưa liên hệ' : 'Đánh dấu đã liên hệ';
      toggleBtn.addEventListener('click', function () {
        Leads.toggleLeadStatus(item.id);
        renderDashboard();
      });

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'adm-btn adm-btn-danger-ghost adm-btn-sm';
      delBtn.textContent = 'Xóa';
      delBtn.addEventListener('click', function () {
        if (!window.confirm('Xóa yêu cầu tư vấn của "' + item.fullName + '"?')) return;
        Leads.deleteLead(item.id);
        renderDashboard();
        showToast('Đã xóa yêu cầu tư vấn.');
      });

      cardActs.append(toggleBtn, delBtn);
      top.append(left, cardActs);

      var meta = document.createElement('div');
      meta.className = 'adm-lead-meta';
      var parts = [
        'SĐT: ' + item.phone,
        item.email ? 'Email: ' + item.email : '',
        item.gradeLevel ? 'Cấp học: ' + item.gradeLevel : '',
        'Nguồn: ' + (item.source || 'Website'),
        'Thời gian: ' + formatLeadDate(item.createdAt)
      ].filter(Boolean);
      parts.forEach(function (txt) {
        var span = document.createElement('span');
        span.textContent = txt;
        meta.appendChild(span);
      });

      card.append(top, meta);

      if (item.note) {
        var noteEl = document.createElement('p');
        noteEl.className = 'adm-lead-note';
        noteEl.textContent = 'Lời nhắn: ' + item.note;
        card.appendChild(noteEl);
      }

      listWrap.appendChild(card);
    });

    leadsViewEl.appendChild(listWrap);
  }

  root.SiteCMS = root.SiteCMS || {};
  root.SiteCMS.AdminPanels = root.SiteCMS.AdminPanels || {};
  root.SiteCMS.AdminPanels.renderLeadsInbox = renderLeadsInbox;
})(typeof window !== 'undefined' ? window : globalThis);
