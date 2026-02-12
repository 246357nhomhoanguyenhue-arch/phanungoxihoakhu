
/**
 * GOOGLE APPS SCRIPT WEB APP - DỰ ÁN "PHẢN ỨNG"
 * Xử lý yêu cầu từ ứng dụng Frontend
 */

const COBALT_BLUE = "#0047AB";

/**
 * Khởi tạo cấu trúc Database (Chạy lần đầu)
 */
function setupDatabase() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const schema = [
    { name: "Người dùng", headers: ["Email", "Họ tên học sinh", "Ngày đăng ký", "Chuỗi ngày học", "Tổng huy chương", "Điểm uy tín"] },
    { name: "Nhật ký Đăng nhập", headers: ["Email", "Họ tên", "Thời gian", "Thiết bị"] },
    { name: "Vua Tốc Độ", headers: ["Email", "Thời gian thực hiện", "Chất", "Thời gian làm", "Kết quả", "Ghi chú"] },
    { name: "Phân Biệt Địch Ta", headers: ["Email", "Thời gian thực hiện", "Phản ứng", "Kết quả", "Số lỗi"] },
    { name: "Cân Bằng Phản Ứng", headers: ["Email", "Thời gian thực hiện", "Phản ứng", "Kết quả", "Sai ở bước", "Lần thử"] },
    { name: "Huy Chương", headers: ["Email", "Mã huy chương", "Tên huy chương", "Ngày đạt", "Lời khen"] }
  ];

  schema.forEach(table => {
    let sheet = ss.getSheetByName(table.name);
    if (!sheet) sheet = ss.insertSheet(table.name);
    if (sheet.getLastRow() === 0) {
      const headerRange = sheet.getRange(1, 1, 1, table.headers.length);
      headerRange.setValues([table.headers]).setBackground(COBALT_BLUE).setFontColor("white").setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    sheet.autoResizeColumns(1, table.headers.length);
  });
  return "Hệ thống đã sẵn sàng!";
}

/**
 * Xử lý POST request từ ứng dụng
 */
function doPost(e) {
  try {
    const requestData = JSON.parse(e.postData.contents);
    const { action, payload } = requestData;
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let resultData;

    switch (action) {
      case 'user_login':
        resultData = handleLogin(ss, payload);
        break;
      case 'record_game':
        resultData = handleRecordGame(ss, payload);
        break;
      case 'award_medal':
        resultData = handleAwardMedal(ss, payload);
        break;
      default:
        throw new Error("Hành động không hợp lệ: " + action);
    }

    return createJsonResponse(true, resultData);
  } catch (error) {
    return createJsonResponse(false, null, error.message);
  }
}

function handleLogin(ss, payload) {
  const sheet = ss.getSheetByName("Người dùng");
  const logSheet = ss.getSheetByName("Nhật ký Đăng nhập");
  const users = sheet.getDataRange().getValues();
  let userRow = -1;

  for (let i = 1; i < users.length; i++) {
    if (users[i][0] === payload.email) {
      userRow = i + 1;
      break;
    }
  }

  const now = new Date();
  if (userRow === -1) {
    sheet.appendRow([payload.email, payload.name, now, 1, 0, 100]);
  } else {
    const currentStreak = users[userRow-1][3] || 0;
    sheet.getRange(userRow, 4).setValue(currentStreak + 1);
  }
  
  logSheet.appendRow([payload.email, payload.name, now, payload.device || "Unknown"]);
  return { status: "OK" };
}

function handleRecordGame(ss, payload) {
  const now = new Date();
  if (payload.type === 'speed') {
    ss.getSheetByName("Vua Tốc Độ").appendRow([payload.email, now, payload.formula, payload.time, payload.result, payload.notes]);
  } else if (payload.type === 'id') {
    ss.getSheetByName("Phân Biệt Địch Ta").appendRow([payload.email, now, payload.reaction, payload.result, payload.errors]);
  } else if (payload.type === 'balance') {
    ss.getSheetByName("Cân Bằng Phản Ứng").appendRow([payload.email, now, payload.reaction, payload.result, payload.failedStep, payload.retries]);
  }
  return { status: "Recorded" };
}

function handleAwardMedal(ss, payload) {
  const now = new Date();
  ss.getSheetByName("Huy Chương").appendRow([payload.email, payload.medalId, payload.medalName, now, payload.praise]);
  
  // Cập nhật count ở bảng User
  const userSheet = ss.getSheetByName("Người dùng");
  const users = userSheet.getDataRange().getValues();
  for (let i = 1; i < users.length; i++) {
    if (users[i][0] === payload.email) {
      const current = users[i][4] || 0;
      userSheet.getRange(i + 1, 5).setValue(current + 1);
      break;
    }
  }
  return { status: "Awarded" };
}

function createJsonResponse(ok, data, error = null) {
  const result = JSON.stringify({ ok, data, error });
  return ContentService.createTextOutput(result).setMimeType(ContentService.MimeType.JSON);
}
