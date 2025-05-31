// Test avatar generation
const testBios = [
    "Professional crypto trader with diamond hands, loves DeFi and meme coins",
    "Content creator focusing on tech reviews and gaming",
    "Electronic music producer and DJ, creating beats daily"
];

const generateAvatarUrl = (prompt) => {
    console.log('🔧 Input prompt for avatar:', prompt);

    // Clean and enhance the prompt for better avatar generation
    let cleanPrompt = prompt;

    // If it's a long prompt, extract key visual elements
    if (prompt.length > 100) {
        // Extract key visual descriptors for avatar generation
        cleanPrompt = prompt.split('.')[0]; // Take first sentence
    }

    // Add avatar-specific context to improve image quality
    const avatarPrompt = `professional portrait avatar, ${cleanPrompt}, digital art style, clean background, high quality`;

    console.log('🎨 Enhanced avatar prompt:', avatarPrompt);

    const encodedPrompt = encodeURIComponent(avatarPrompt);
    const avatarUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}`;

    console.log('🔗 Final avatar URL:', avatarUrl);

    return avatarUrl;
};

console.log('🧪 Testing avatar generation...\n');

for (let i = 0; i < testBios.length; i++) {
    console.log(`Test ${i + 1}:`);
    const avatarUrl = generateAvatarUrl(testBios[i]);
    console.log(`✅ Generated URL: ${avatarUrl}\n`);
}

console.log('🔍 You can test these URLs in your browser to see if they return images.');
console.log('Example: Copy one of the URLs above and paste it into your browser address bar.');

process.exit(0); 