export const contactDetails = {
  email: "tezaswi777@gmail.com",
  phone: "7991101500",
  phoneDisplay: "+91-7991101500",
  linkedin: "https://linkedin.com/in/tezaswi-raj-profile",
  github: "https://github.com/tezaswiraj7222",
} as const;

export const contactLinks = {
  email: `mailto:${contactDetails.email}`,
  phone: `tel:+91${contactDetails.phone}`,
  linkedin: contactDetails.linkedin,
  github: contactDetails.github,
} as const;