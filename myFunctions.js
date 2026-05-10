// =============================================
// myFunctions.js - Food Ordering Website
// =============================================

$(document).ready(function () {

  // ===== Mark active nav link =====
  const currentPage = window.location.pathname.split('/').pop();
  $('.navbar ul li a').each(function () {
    if ($(this).attr('href') === currentPage) {
      $(this).addClass('active');
    }
  });

  // ===== Toggle meal details =====
  $('.toggle-btn').on('click', function () {
    const mealId = $(this).data('meal');
    const detailRow = $('#detail-' + mealId);

    if (detailRow.is(':visible')) {
      detailRow.slideUp(200);
      $(this).removeClass('active').text('+');
    } else {
      detailRow.slideDown(200);
      $(this).addClass('active').text('−');
    }
  });

  // ===== Continue button - show order form =====
  $('#continueBtn').on('click', function () {
    const selected = $('input[name="meal"]:checked');
    if (selected.length === 0) {
      alert('الرجاء اختيار وجبة واحدة على الأقل');
      return;
    }
    $('#orderForm').slideDown(300);
    $('html, body').animate({ scrollTop: $('#orderForm').offset().top - 80 }, 400);
  });

  // ===== Form Submit =====
  $('#submitBtn').on('click', function () {
    if (validateForm()) {
      showOrderSummary();
    }
  });

  // ===== Close modal =====
  $('#closeModal').on('click', function () {
    $('#orderModal').removeClass('show');
  });

  $('#orderModal').on('click', function (e) {
    if ($(e.target).is('#orderModal')) {
      $('#orderModal').removeClass('show');
    }
  });

});


// =============================================
// VALIDATION FUNCTIONS
// =============================================

function validateForm() {
  let valid = true;

  // --- Full Name: Arabic letters only ---
  const name = $('#fullName').val().trim();
  const nameRegex = /^[\u0600-\u06FF\s]+$/;
  if (name === '' || !nameRegex.test(name)) {
    showError('nameError', 'الاسم يجب أن يحتوي على أحرف عربية فقط');
    $('#fullName').addClass('error');
    valid = false;
  } else {
    hideError('nameError');
    $('#fullName').removeClass('error');
  }

  // --- National ID: 11 digits, first 2 digits = valid province code ---
  const nationalId = $('#nationalId').val().trim();
  const validProvinces = ['01','02','03','04','05','06','07','08','09','10','11','12','13','14'];
  const idRegex = /^\d{11}$/;
  if (!idRegex.test(nationalId)) {
    showError('idError', 'الرقم الوطني يجب أن يتكون من 11 رقماً');
    $('#nationalId').addClass('error');
    valid = false;
  } else if (!validProvinces.includes(nationalId.slice(-2))) {
    showError('idError', 'رمز المحافظة غير صحيح (الخانتان الأخيرتان)');
    $('#nationalId').addClass('error');
    valid = false;
  } else {
    hideError('idError');
    $('#nationalId').removeClass('error');
  }

  // --- Birthdate: yyyy-mm-dd format ---
  const birthdate = $('#birthdate').val().trim();
  if (birthdate !== '') {
    const dateRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    if (!dateRegex.test(birthdate)) {
      showError('birthdateError', 'تنسيق التاريخ يجب أن يكون: yyyy-mm-dd');
      $('#birthdate').addClass('error');
      valid = false;
    } else {
      hideError('birthdateError');
      $('#birthdate').removeClass('error');
    }
  } else {
    hideError('birthdateError');
    $('#birthdate').removeClass('error');
  }

  // --- Mobile: Syriatel (09xxxxxxxx) or MTN (09xxxxxxxx) patterns ---
  // Syriatel: 09 + 4 (for Syriatel) or 099, MTN: 093, 094, 095, 096, 0932..
  // Syria mobile: Syriatel starts with 09 + [11|22|33|44|55|66|88|99]
  // MTN starts with 09 + [30-39 | 40-59 | 70-79]
  // Simplified: valid Syrian mobile = 0 followed by 9 digits total = 10 digits starting 09
  const mobile = $('#mobile').val().trim();
  if (mobile !== '') {
    // Syriatel: 0944, 0933, 0911, 0966, 0955, 0988, 099x  (09[1|3|4|5|6|8|9]xxxxxxx)
    // MTN Syria: 093x, 094x but actually: MTN = 0930..0939, 0940..0949 some, Syriatel rest
    // General Syrian mobile: 10 digits starting with 09
    const mobileRegex = /^09[0-9]{8}$/;
    if (!mobileRegex.test(mobile)) {
      showError('mobileError', 'رقم الموبايل غير صحيح (يجب أن يبدأ بـ 09 ويتكون من 10 أرقام)');
      $('#mobile').addClass('error');
      valid = false;
    } else {
      hideError('mobileError');
      $('#mobile').removeClass('error');
    }
  } else {
    hideError('mobileError');
    $('#mobile').removeClass('error');
  }

  // --- Email ---
  const email = $('#email').val().trim();
  if (email !== '') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showError('emailError', 'صيغة البريد الإلكتروني غير صحيحة');
      $('#email').addClass('error');
      valid = false;
    } else {
      hideError('emailError');
      $('#email').removeClass('error');
    }
  } else {
    hideError('emailError');
    $('#email').removeClass('error');
  }

  return valid;
}

function showError(id, msg) {
  $('#' + id).text(msg).addClass('show');
}

function hideError(id) {
  $('#' + id).removeClass('show');
}


// =============================================
// ORDER SUMMARY
// =============================================

function showOrderSummary() {
  const selected = $('input[name="meal"]:checked');
  let html = '';
  let total = 0;

  selected.each(function () {
    const row = $(this).closest('tr');
    const code = row.find('.meal-code').text();
    const name = row.find('.meal-name').text();
    const price = parseInt(row.find('.meal-price').data('price'));
    total += price;

    html += `<div class="modal-item">
      <span>${code} - ${name}</span>
      <span class="price">${price.toLocaleString()} ل.س</span>
    </div>`;
  });

  const tax = Math.round(total * 0.05);
  const finalTotal = total - tax;

  html += `<div class="total">
    <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
      <span>المجموع قبل الضريبة:</span>
      <span>${total.toLocaleString()} ل.س</span>
    </div>
    <div style="display:flex;justify-content:space-between;margin-bottom:6px;color:#e74c3c;font-size:14px;">
      <span>خصم ضريبة 5%:</span>
      <span>- ${tax.toLocaleString()} ل.س</span>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:1.1rem;">
      <span>المجموع النهائي:</span>
      <span>${finalTotal.toLocaleString()} ل.س</span>
    </div>
  </div>`;

  $('#modalContent').html(html);
  $('#orderModal').addClass('show');
}
