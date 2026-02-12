
const GAS_URL = "https://script.google.com/macros/s/AKfycbw8gt0ZJPW8EK1qQBSZtbmPu8E7KP3-Q5mPp5YTHTFx1wcRp_Fd9-dM_F9-Od98vSsOGA/exec";

export const databaseService = {
  async post(action: string, payload: any) {
    try {
      // Sử dụng fetch với mode cors. GAS trả về 302 redirect nên fetch sẽ tự xử lý.
      const response = await fetch(GAS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ action, payload }),
      });
      const text = await response.text();
      return JSON.parse(text);
    } catch (error) {
      console.error("Database connection error:", error);
      return { ok: false, error: "Không thể kết nối với máy chủ database." };
    }
  },

  async login(email: string, name: string) {
    return this.post('user_login', { 
      email, 
      name, 
      device: navigator.userAgent 
    });
  },

  async recordSpeedGame(email: string, formula: string, time: number, result: boolean, notes: string) {
    return this.post('record_game', {
      email,
      type: 'speed',
      formula,
      time,
      result: result ? "Đúng" : "Sai",
      notes
    });
  },

  async recordIdGame(email: string, reaction: string, result: boolean, errors: number) {
    return this.post('record_game', {
      email,
      type: 'id',
      reaction,
      result: result ? "Hoàn hảo" : "Có lỗi",
      errors
    });
  },

  async recordBalanceGame(email: string, reaction: string, result: string, failedStep: string, retries: number) {
    return this.post('record_game', {
      email,
      type: 'balance',
      reaction,
      result, // Hoàn thành / Thất bại
      failedStep,
      retries
    });
  },

  async awardMedal(email: string, medalId: string, medalName: string, praise: string) {
    return this.post('award_medal', { 
      email, 
      medalId, 
      medalName, 
      praise 
    });
  }
};
