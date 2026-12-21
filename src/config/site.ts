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
    zalo: "https://zalo.me/0859999698",
    parentSite: "https://www.cic.com.vn",
  },
  contact: {
    hotline: "085 999 9698",
    hotlineHref: "tel:+84859999698",
    hotlineSecondary: "+84 88 691 6666",
    hotlineSecondaryHref: "tel:+84886916666",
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
      "https://maps.google.com/maps?q=VG%20Building%2C%20235%20Nguy%E1%BB%85n%20Tr%C3%A3i%2C%20Kh%C6%B0%C6%A1ng%20%C4%90%C3%ACnh%2C%20H%C3%A0%20N%E1%BB%99i%2C%20Vi%E1%BB%87t%20Nam&z=16&output=embed",
    mapExternalUrl:
      "https://www.google.com/maps/search/?api=1&query=VG%20Building%20235%20Nguyen%20Trai%20Ha%20Noi%20Viet%20Nam",
    hcmBranch: {
      name: "Chi nhánh Thành phố Hồ Chí Minh",
      nameEn: "Ho Chi Minh Branch",
      address: "36 Nguyễn Huy Lượng, P. Bình Thạnh, Tp HCM",
      addressEn: "36 Nguyen Huy Luong, Binh Thanh Ward, Ho Chi Minh City",
      telephone: "+84 28 6289 9022",
      fax: "+84 28 6289 9033",
      email: "cichcm@cic.com.vn",
      mapEmbedUrl:
        "https://maps.google.com/maps?q=36%20Nguy%E1%BB%85n%20Huy%20L%C6%B0%E1%BB%A3ng%2C%20B%C3%ACnh%20Th%E1%BA%A1nh%2C%20TP.%20H%E1%BB%93%20Ch%C3%AD%20Minh&z=16&output=embed",
      mapExternalUrl:
        "https://www.google.com/maps/search/?api=1&query=36+Nguyen+Huy+Luong+Binh+Thanh+Ho+Chi+Minh",
    },
  },
} as const;
