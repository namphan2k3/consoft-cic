export const siteConfig = {
  name: "CIC Consoft",
  shortName: "consoft.vn",
  companyName: "CÔNG TY CỔ PHẦN CÔNG NGHỆ VÀ TƯ VẤN CIC",
  companyNameEn: "CIC TECHNOLOGY AND CONSULTANCY JSC",
  slogan: "Nhịp bước cùng công nghệ.",
  sloganEn: "Keeping pace with technology.",
  description:
    "Cung cấp phần mềm kỹ thuật bản quyền CSI (ETABS, SAP2000, SAFE), Bentley (PLAXIS, SACS, iTwin), IDEA StatiCa, enjiCAD, ADAPT, Autodesk và dịch vụ đào tạo từ CIC.",
  descriptionEn:
    "Authorized provider of engineering software: CSI (ETABS, SAP2000, SAFE), Bentley (PLAXIS, SACS, iTwin), IDEA StatiCa, enjiCAD, ADAPT, Autodesk and consulting services by CIC.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://consoft.vn").replace(
    /\/+$/,
    "",
  ),
  locale: "vi_VN",
  logos: {
    primary: "/assets/cic-logo-since-1990.png",
    padded: "/assets/cic-logo-since-1990-padded.png",
    favicon: "/assets/favicon.ico",
  },
  social: {
    facebook: "https://www.facebook.com/CICTechnologyandConsultancyVN/",
    youtube: "https://www.youtube.com/channel/UCVrD2Lw1V96ggdwQNs87qEQ",
    parentSite: "https://www.cic.com.vn",
  },
  contact: {
    hotline: "085 999 9698",
    hotlineHref: "tel:+84859999698",
    telephone: "+84 243974 6798",
    email: "cic.dcs@cic.com.vn",
    address: "VG Building, 235 Nguyễn Trãi, Khương Đình, Hà Nội",
    addressEn: "VG Building, 235 Nguyen Trai, Khuong Dinh Ward, Hanoi City",
    addressLines: [
      "VG Building, 235 Nguyễn Trãi",
      "Khương Đình, Thành phố Hà Nội",
      "Việt Nam",
    ],
    mapEmbedUrl:
      "https://maps.google.com/maps?q=VG%20Building%2C%20235%20Nguy%E1%BB%85n%20Tr%C3%A3i%2C%20H%C3%A0%20N%E1%BB%99i%2C%20Vi%E1%BB%87t%20Nam&z=16&output=embed",
    mapExternalUrl:
      "https://www.google.com/maps/search/?api=1&query=VG%20Building%20235%20Nguyen%20Trai%20Ha%20Noi%20Viet%20Nam",
  },
} as const;
