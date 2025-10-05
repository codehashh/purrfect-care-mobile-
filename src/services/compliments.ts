export const defaultCompliments = [
  "Your pet's love is the purest form of magic in this world! ✨",
  "The way your furry friend looks at you is proof that angels exist! 😇",
  "Your pet's happiness is contagious - they make everything better! 🌟",
  "That adorable little wiggle when they see you is pure joy! 🐾",
  "Your pet has mastered the art of unconditional love! ❤️",
  "Their silly antics always know how to brighten your day! 😄",
  "Your pet's trust in you is the most beautiful thing ever! 🤗",
  "The bond you share with your pet is truly special! 💕",
  "Your pet's cuddles are the best medicine for any bad day! 🫂",
  "The way your pet comforts you shows they understand your heart! 💖",
  "Your pet's playful energy brings out the best in you! 🎾",
  "Their gentle soul makes the world a more beautiful place! 🌸",
  "Your pet's loyalty is a treasure beyond measure! 💎",
  "The joy your pet brings to your life is immeasurable! 🌈",
  "Your furry friend's presence makes every house a home! 🏠",
  "Their innocent eyes see the very best in you! 👀",
  "Your pet's morning greetings are the perfect start to any day! 🌅",
  "The way your pet sleeps so peacefully shows they feel safe with you! 😴",
  "Your pet's unique personality adds so much color to your life! 🎨",
  "Their gentle paws have walked straight into your heart! 🐾❤️"
];

export const generateRandomCompliment = (): string => {
  const randomIndex = Math.floor(Math.random() * defaultCompliments.length);
  return defaultCompliments[randomIndex];
};