
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const chemistryService = {
  async getOxidationData(formula: string) {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Phân tích chất hóa học: ${formula}. 
      Yêu cầu:
      1. Xác định số oxi hóa của tất cả các nguyên tố trong công thức.
      2. Trả về danh sách các nguyên tố THEO ĐÚNG THỨ TỰ xuất hiện trong công thức hóa học gốc.
      3. Chọn 1 hoặc 2 nguyên tố quan trọng nhất (như Kim loại chuyển tiếp, Phi kim chính) để ẩn đi (isHidden: true).
      4. Các nguyên tố còn lại (thường là H, O, Na, K...) để hiện số oxi hóa làm gợi ý (isHidden: false).
      5. Phần giải thích phải ngắn gọn, dễ hiểu, nêu rõ quy tắc xác định (vd: tổng bằng 0, O là -2, H là +1...).`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            formula: { type: Type.STRING },
            elements: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  symbol: { type: Type.STRING, description: "Ký hiệu hóa học của nguyên tố" },
                  oxidationState: { type: Type.STRING, description: "Số oxi hóa (vd: +7, -2, 0)" },
                  isHidden: { type: Type.BOOLEAN, description: "Có ẩn đi để học sinh điền không?" },
                  hint: { type: Type.STRING }
                },
                required: ["symbol", "oxidationState", "isHidden"]
              }
            },
            explanation: { type: Type.STRING }
          },
          required: ["formula", "elements", "explanation"]
        }
      }
    });
    return JSON.parse(response.text);
  },

  async getRedoxIdentification(reaction: string) {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Phân tích phản ứng oxi hóa khử: ${reaction}. 
      Xác định:
      1. Chất khử (chất nhường e), Chất oxi hóa (chất nhận e) trong các chất phản ứng.
      2. Viết các bán phản ứng (quá trình oxi hóa và quá trình khử) rõ ràng, bao gồm số e trao đổi.
      Ví dụ: Zn -> Zn2+ + 2e`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            part1: {
              type: Type.OBJECT,
              properties: {
                reactants: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      formula: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ["oxidant", "reductant", "none"] }
                    }
                  }
                }
              }
            },
            part2: {
              type: Type.OBJECT,
              properties: {
                halfReactions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      equation: { type: Type.STRING },
                      type: { type: Type.STRING, enum: ["oxidation", "reduction"] }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  },

  async getBalancingSteps(reaction: string) {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Hướng dẫn cân bằng phản ứng oxi hóa khử theo 4 bước chi tiết cho phản ứng: ${reaction}. 
      Yêu cầu đặc biệt cho Bước 1: Trả về mảng các phần (parts) của phương trình. Mỗi phần chứa văn bản (text) và nếu phần đó chứa nguyên tố thay đổi số oxi hóa, hãy đánh dấu vị trí và số oxi hóa đúng.
      Yêu cầu đặc biệt cho Bước 4: Cung cấp mảng hệ số (coefficients) chính xác cho từng chất theo thứ tự từ trái sang phải. Nếu hệ số là 1, hãy để là "1".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            step1: {
              type: Type.OBJECT,
              properties: {
                equationParts: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      text: { type: Type.STRING },
                      hasInput: { type: Type.BOOLEAN },
                      correctValue: { type: Type.STRING },
                      targetSymbol: { type: Type.STRING }
                    }
                  }
                },
                explanation: { type: Type.STRING }
              }
            },
            step2: {
              type: Type.OBJECT,
              properties: {
                oxidant: { type: Type.STRING },
                reductant: { type: Type.STRING },
                oxidationProcess: { type: Type.STRING },
                reductionProcess: { type: Type.STRING },
                explanation: { type: Type.STRING }
              }
            },
            step3: {
              type: Type.OBJECT,
              properties: {
                oxidationFactor: { type: Type.NUMBER },
                reductionFactor: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              }
            },
            step4: {
              type: Type.OBJECT,
              properties: {
                balancedEquation: { type: Type.STRING },
                coefficients: { type: Type.ARRAY, items: { type: Type.STRING } },
                explanation: { type: Type.STRING }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  }
};
