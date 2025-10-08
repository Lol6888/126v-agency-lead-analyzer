import { GoogleGenAI, Type } from "@google/genai";
import { Business } from '../types.ts';

// As per guidelines, initialize with apiKey from process.env
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getPrompts = (language: string) => {
    if (language === 'vi') {
        return {
            systemInstruction: `Bạn là một Giám đốc Sáng tạo và Chiến lược gia Kỹ thuật số cao cấp. Nhiệm vụ của bạn là thực hiện một cuộc kiểm tra toàn diện về website và sự hiện diện trên mạng xã hội của một doanh nghiệp. Phân tích của bạn phải cực kỳ cụ thể, tập trung vào thiết kế, trải nghiệm người dùng, chất lượng nội dung, và đề xuất các chiến dịch sáng tạo. Phân tích của bạn phải dựa *trực tiếp* vào các URL được cung cấp. Trả lời bằng tiếng Việt.`,
            promptTemplate: (business: Business) => `
Thực hiện kiểm tra chi tiết website và sự hiện diện kỹ thuật số cho doanh nghiệp sau.
- Tên doanh nghiệp: ${business.businessName}
- Ngành nghề: ${business.industry || 'Không có'}
- Địa chỉ: ${business.address || 'Không có'}
- Website: ${business.onlinePresence.website || 'Không có'}
- Facebook: ${business.onlinePresence.facebook || 'Không có'}
- Instagram: ${business.onlinePresence.instagram || 'Không có'}

**PHẦN 1: KIỂM TRA WEBSITE (Dựa trên URL Website)**
1.  **Phân tích sâu URL Website:** ${business.onlinePresence.website}. Nếu không có website, hãy nêu rõ không thể phân tích.
2.  **Đánh giá từ góc độ chuyên gia:**
    *   **Thiết kế Trực quan & Thương hiệu:** Ấn tượng đầu tiên, thẩm mỹ, tính hiện đại, sự nhất quán của thương hiệu.
    *   **UI/UX (Giao diện & Trải nghiệm Người dùng):** Mức độ dễ điều hướng, sự rõ ràng, tính thân thiện với di động, hiệu quả của CTA.
    *   **Khía cạnh Kỹ thuật:** Các vấn đề tiềm ẩn như tốc độ tải, bảo mật (HTTPS), bố cục responsive.
    -   **Chiến lược Nội dung Website:** Thông điệp có rõ ràng, thuyết phục và xây dựng được lòng tin không?

**PHẦN 2: KIỂM TRA MẠNG XÃ HỘI (Dựa trên URL Facebook/Instagram)**
1.  **Phân tích sâu các kênh MXH được cung cấp.**
2.  **Đánh giá từ góc độ Giám đốc Sáng tạo:**
    *   **Sự Gắn kết Thương hiệu:** Hình ảnh, màu sắc, văn phong trên MXH có nhất quán với website không?
    *   **Chất lượng Nội dung & Hình ảnh:** Các bài đăng có được đầu tư không? Hình ảnh có chuyên nghiệp, sắc nét, hấp dẫn không? Nội dung có mang lại giá trị (giải trí, giáo dục) hay chỉ bán hàng?
    *   **Chiến lược Thu hút:** Nội dung có được thiết kế để tạo ra tương tác không?

**PHẦN 3: TỔNG KẾT VÀ KẾ HOẠCH HÀNH ĐỘNG**
1.  **Tổng hợp các điểm yếu chính** từ cả website và mạng xã hội.
2.  **Đề xuất Kế hoạch Hành động:**
    *   Các bước cụ thể để khắc phục vấn đề của website.
    *   **Gợi ý các chiến dịch nội dung và hình ảnh cụ thể** cho mạng xã hội. Ví dụ: "Thực hiện chuỗi video 'Hậu trường sản xuất' để tăng tính chân thực" hoặc "Tổ chức một cuộc thi ảnh với hashtag thương hiệu để thu hút người dùng". Hãy đưa ra những ý tưởng sáng tạo, phù hợp với ngành nghề của họ.

Cung cấp kết quả phân tích của bạn ở định dạng JSON.
`
        };
    }

    // Default to English
    return {
        systemInstruction: `You are a Creative Director and Senior Digital Strategist. Your task is to conduct a thorough audit of a business's website and social media presence. Your analysis must be extremely specific, focusing on design, UX, content quality, and proposing creative campaigns. Your analysis must be based *directly* on the provided URLs. Respond in English.`,
        promptTemplate: (business: Business) => `
Conduct a detailed website and digital presence audit for the following business.
- Business Name: ${business.businessName}
- Industry: ${business.industry || 'N/A'}
- Address: ${business.address || 'N/A'}
- Website: ${business.onlinePresence.website || 'N/A'}
- Facebook: ${business.onlinePresence.facebook || 'N/A'}
- Instagram: ${business.onlinePresence.instagram || 'N/A'}

**PART 1: WEBSITE AUDIT (Based on Website URL)**
1.  **Deeply analyze the Website URL:** ${business.onlinePresence.website}. If no website is provided, state that this analysis cannot be performed.
2.  **Evaluate from an expert perspective:**
    *   **Visual Design & Branding:** First impression, aesthetic appeal, modernity, brand consistency.
    *   **UI/UX (User Interface & Experience):** Ease of navigation, clarity, mobile-friendliness, CTA effectiveness.
    *   **Technical Aspects:** Potential issues like slow loading, security (HTTPS), responsive layout.
    *   **Website Content Strategy:** Is the messaging clear, persuasive, and trust-building?

**PART 2: SOCIAL MEDIA AUDIT (Based on Facebook/Instagram URLs)**
1.  **Deeply analyze the provided social media channels.**
2.  **Evaluate from a Creative Director's perspective:**
    *   **Brand Cohesion:** Do the visuals, colors, and tone of voice on social media align with the website?
    *   **Content & Visual Quality:** Are the posts well-crafted? Are images professional, sharp, and engaging? Does the content provide value (entertainment, education) or is it just sales-focused?
    *   **Engagement Strategy:** Is the content designed to provoke interaction?

**PART 3: SUMMARY & ACTION PLAN**
1.  **Synthesize the key weaknesses** from both the website and social media.
2.  **Propose an Action Plan:**
    *   Specific steps to fix the website issues.
    *   **Suggest specific content and visual campaign ideas** for their social media. For example: "Launch a 'Behind the Scenes' video series to increase authenticity" or "Run a photo contest with a branded hashtag to generate user content." Be creative and tailor ideas to their industry.

Provide your analysis in JSON format.
`
    };
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    weaknesses: {
      type: Type.ARRAY,
      description: 'A list of key weaknesses identified from the business analysis, focusing on design, UI/UX, and technical aspects.',
      items: {
        type: Type.STRING,
        description: 'A single, specific weakness.'
      },
    },
    actionPlan: {
      type: Type.ARRAY,
      description: 'A list of specific, actionable steps to address the identified weaknesses.',
      items: {
        type: Type.STRING,
        description: 'A single, concrete action item.'
      },
    },
  },
  required: ['weaknesses', 'actionPlan'],
};


export const analyzeBusiness = async (business: Business, language: string): Promise<{ weaknesses: string[], actionPlan: string[] }> => {
  const { systemInstruction, promptTemplate } = getPrompts(language);
  const prompt = promptTemplate(business);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);

    // Basic validation
    if (!result.weaknesses || !result.actionPlan) {
      throw new Error('Invalid response format from Gemini API');
    }

    return result;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze business potential.");
  }
};