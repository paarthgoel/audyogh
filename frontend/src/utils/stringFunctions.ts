export const capitalizeWords = (str: string) => {
  if (str === null || str === undefined) return str;
  return str
    .replace(/([a-z])([A-Z])/g, "$1 $2") // Add space between camel case words
    .replace(/\b\w/g, (char) => char.toUpperCase()); // Capitalize the first letter of each word
};
export const lowerCaseWordsWithGap = (str: string) => {
  return str
    .replace(/([a-z])([A-Z])/g, "$1 $2") // Add space between camel case words
    .toLowerCase(); // Capitalize the first letter of each word
};
export const lowercaseHyphene = (str: string) => {
  return str.replace(/\s+/g, "-").toLowerCase();
};
export const removeHtmlTagFromContent = (text:string)=>{
  const plainText = text?.replace(/<[^>]+>/g, "") || "";
  return plainText
}

