import type { Locale } from "@/lib/types";

export const uiDict = {
  vi: {
    news: "Tin tức",
    contact: "Liên hệ",
    products: "Sản phẩm",
    search: "Tìm kiếm",
    searchPlaceholder: "Tìm kiếm phần mềm, tin tức...",
    viewDetail: "Xem chi tiết",
    featuredProducts: "Sản phẩm nổi bật",
    featuredSubtitle: "Công nghệ cho một thế giới tốt đẹp hơn",
    ourCustomers: "Khách hàng của chúng tôi",
    introduction: "Giới thiệu",
    categories: "Danh mục",
    hotlineTitle: "HOTLINE",
    onlineSupport: "Hỗ trợ trực tuyến",
    northSale: "Kinh doanh Miền Bắc",
    southSale: "Kinh doanh Miền Nam",
    backHome: "Về trang chủ",
    noResults: "Không tìm thấy kết quả phù hợp.",
    readMore: "Đọc tiếp",
    prev: "Trước",
    next: "Sau",
    tabs: {
      overview: "Tổng quan",
      features: "Tính năng",
      documents: "Tài liệu",
      video: "Video",
      config: "Cấu hình",
      trial: "Dùng thử",
      pricing: "Báo giá",
    },
    form: {
      fullName: "Họ và tên",
      company: "Công ty / Đơn vị",
      email: "Email",
      phone: "Số điện thoại",
      address: "Địa chỉ",
      software: "Phần mềm quan tâm",
      message: "Nội dung yêu cầu",
      send: "Gửi yêu cầu",
      download: "Đăng ký dùng thử",
      trialHint: "Điền thông tin để nhận hướng dẫn và bộ cài dùng thử từ CIC.",
      success: "Cảm ơn bạn! CIC đã tiếp nhận yêu cầu và sẽ liên hệ sớm nhất.",
    },
    contactPage: {
      heading: "Liên hệ với chúng tôi",
      sendMessage: "Gửi tin nhắn cho CIC",
      respondNote: "Đội ngũ chuyên viên của chúng tôi sẽ phản hồi trong thời gian sớm nhất.",
      offices: "Hệ thống văn phòng CIC",
      hnOffice: "Trụ sở chính Hà Nội",
      hcmOffice: "Chi nhánh TP. Hồ Chí Minh",
    },
  },
  en: {
    news: "News",
    contact: "Contact",
    products: "Products",
    search: "Search",
    searchPlaceholder: "Search software, news...",
    viewDetail: "View details",
    featuredProducts: "Featured Products",
    featuredSubtitle: "Technology for a better world",
    ourCustomers: "Our Customers",
    introduction: "About",
    categories: "Categories",
    hotlineTitle: "HOTLINE",
    onlineSupport: "Online Support",
    northSale: "Northern Region Sales",
    southSale: "Southern Region Sales",
    backHome: "Back to home",
    noResults: "No matching results found.",
    readMore: "Read more",
    prev: "Previous",
    next: "Next",
    tabs: {
      overview: "Overview",
      features: "Features",
      documents: "Documents",
      video: "Video",
      config: "System Requirements",
      trial: "Free Trial",
      pricing: "Request Quote",
    },
    form: {
      fullName: "Full name",
      company: "Company / Organization",
      email: "Email",
      phone: "Phone number",
      address: "Address",
      software: "Software of interest",
      message: "Message",
      send: "Submit request",
      download: "Request trial",
      trialHint: "Submit your details to receive trial instructions from CIC.",
      success: "Thank you! CIC has received your request and will respond shortly.",
    },
    contactPage: {
      heading: "Contact Us",
      sendMessage: "Send us a message",
      respondNote: "Our specialists will get back to you as soon as possible.",
      offices: "CIC Offices",
      hnOffice: "Hanoi Headquarters",
      hcmOffice: "Ho Chi Minh City Branch",
    },
  },
} as const;

export function getUiText(locale: Locale) {
  return uiDict[locale];
}

export function pickLocalized(
  locale: Locale,
  viValue: string | null | undefined,
  enValue: string | null | undefined,
): string {
  if (locale === "en" && enValue && enValue.trim().length > 0) {
    return enValue;
  }
  return viValue ?? enValue ?? "";
}

export function localePrefix(locale: Locale): string {
  return locale === "en" ? "/en" : "";
}
