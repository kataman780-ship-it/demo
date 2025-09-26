import { GoogleGenAI, Modality, Part } from "@google/genai";
import { GenerationParams, GeneratedImage, ShotAngle, HandGesture, LegGesture, HeadPose } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set. Please set it in your environment.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const shotAngleDescriptions: { [key in ShotAngle]: string } = {
    [ShotAngle.Default]: '',
    [ShotAngle.EyeLevel]: 'An eye-level shot, creating a neutral and direct perspective.',
    [ShotAngle.LowAngle]: 'A low-angle shot, looking up at the character, making them appear powerful.',
    [ShotAngle.HighAngle]: 'A high-angle shot, looking down on the character, making them appear smaller or more vulnerable.',
    [ShotAngle.BirdsEyeView]: 'A bird\'s-eye view shot, directly from above.',
    [ShotAngle.WormsEyeView]: 'A worm\'s-eye view shot, looking straight up from the ground.',
    [ShotAngle.DutchAngle]: 'A Dutch angle shot, with the camera tilted for a dramatic effect.',
    [ShotAngle.OverTheShoulder]: 'An over-the-shoulder shot, looking at the scene from behind a character.',
    [ShotAngle.CloseUp]: 'A close-up shot, focusing tightly on the character\'s face or a specific detail.',
    [ShotAngle.FullShot]: 'A full shot, capturing the character from head to toe.',
};

const handGestureDescriptions: { [key in HandGesture]: string } = {
    [HandGesture.Default]: '',
    [HandGesture.Waving]: 'The character is waving a hand.',
    [HandGesture.Pointing]: 'The character is pointing at something.',
    [HandGesture.ThumbsUp]: 'The character is giving a thumbs-up gesture.',
    [HandGesture.PeaceSign]: 'The character is making a peace sign.',
    [HandGesture.Fist]: 'The character has a clenched fist.',
    [HandGesture.OpenPalm]: 'The character has an open palm gesture.',
    [HandGesture.HandsInPockets]: 'The character has their hands in their pockets.',
};

const legGestureDescriptions: { [key in LegGesture]: string } = {
    [LegGesture.Default]: '',
    [LegGesture.Standing]: 'The character is standing.',
    [LegGesture.Walking]: 'The character is walking.',
    [LegGesture.Running]: 'The character is running.',
    [LegGesture.Sitting]: 'The character is sitting.',
    [LegGesture.Kneeling]: 'The character is kneeling.',
    [LegGesture.LegsCrossed]: 'The character is sitting or standing with their legs crossed.',
};

const headPoseDescriptions: { [key in HeadPose]: string } = {
    [HeadPose.Default]: '',
    [HeadPose.LookingForward]: 'The character is looking forward, directly at the camera or ahead.',
    [HeadPose.LookingAway]: 'The character is looking away from the camera.',
    [HeadPose.Tilted]: 'The character\'s head is slightly tilted.',
    [HeadPose.LookingUp]: 'The character is looking up.',
    [HeadPose.LookingDown]: 'The character is looking down.',
};


// Helper function to get random enum values
const getRandomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Helper to shuffle an array to get unique random items
const shuffleArray = <T>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

// Arrays of possible options, excluding 'default'
const allShotAngles = Object.values(ShotAngle).filter(v => v !== ShotAngle.Default);


/**
 * Generates a single image based on a specific set of parameters.
 * This is the core function called by the main orchestrator.
 */
const generateSingleImage = async (params: GenerationParams): Promise<GeneratedImage[]> => {
    const {
        images,
        referenceImage,
        description,
        sceneryDescription,
        removeBackground,
        outputQuality,
        shotAngle,
        handGesture,
        legGesture,
        headPose,
    } = params;

    const parts: Part[] = [];

    // --- RE-ENGINEERED PROMPT ---
    let prompt = `You are an expert digital artist creating a new image. Your primary task is to place a specific character into a new scene based on detailed instructions.

**RULE #1: CHARACTER IDENTITY (CRITICAL & NON-NEGOTIABLE)**
The person shown in the "MAIN CHARACTER IMAGE(S)" provided is the main subject. It is absolutely essential that you maintain **100% FIDELITY** to their facial features, likeness, body shape, and core identity in the final output. **DO NOT CHANGE THE PERSON'S FACE OR BODY.** This is the most important rule.

**RULE #2: STYLE & COMPOSITION REFERENCE**
If a "STYLE REFERENCE IMAGE" is provided, use it ONLY as inspiration for the artistic style, color palette, lighting, clothing, and overall composition. **DO NOT copy the person or objects from the style reference image.** Only adopt its aesthetic and apply it to the main character.

**RULE #3: SCENE & ACTION DETAILS**
Now, create the new image by placing the main character into a scene with the following details:
`;
    
    if (description) {
        prompt += `- Character & Action: ${description}\n`;
    }
    if (sceneryDescription) {
        prompt += `- Scenery & Background: ${sceneryDescription}\n`;
    }

    const poseInstructions = [
        headPose !== 'default' ? headPoseDescriptions[headPose] : '',
        handGesture !== 'default' ? handGestureDescriptions[handGesture] : '',
        legGesture !== 'default' ? legGestureDescriptions[legGesture] : '',
    ].filter(Boolean).join(' ');

    if (poseInstructions) {
        prompt += `- Pose & Gestures: ${poseInstructions}\n`;
    }
    
    if (shotAngle !== 'default') {
        prompt += `- Camera Angle: ${shotAngleDescriptions[shotAngle]}\n`;
    }

    if (removeBackground) {
        prompt += `- Background Style: The character's background must be made fully transparent.\n`;
    }
    
    if (outputQuality !== 'standard') {
        prompt += `- Output Quality: High-resolution, equivalent to ${outputQuality}.\n`;
    }

    prompt += `\nFinally, return ONLY the final generated image. Do not include any text, conversation, or explanations.`;

    parts.push({ text: prompt });

    // Add main character images with a clear separator
    parts.push({ text: "\n--- MAIN CHARACTER IMAGE(S) ---" });
    images.forEach(img => {
        parts.push({
            inlineData: {
                data: img.base64Image,
                mimeType: img.mimeType,
            }
        });
    });

    // Add style reference image if it exists with a clear separator
    if (referenceImage) {
        parts.push({ text: "\n--- STYLE REFERENCE IMAGE ---" });
        parts.push({
            inlineData: {
                data: referenceImage.base64Image,
                mimeType: referenceImage.mimeType,
            }
        });
    }

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: parts },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    const generatedImages: GeneratedImage[] = [];
    if (response.candidates && response.candidates.length > 0) {
        for (const candidate of response.candidates) {
            if (candidate.content && candidate.content.parts) {
                for (const part of candidate.content.parts) {
                    if (part.inlineData) {
                        generatedImages.push({
                            id: `gen-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                            src: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
                        });
                    }
                }
            }
        }
    }

    if (generatedImages.length === 0) {
        const textResponse = response.text?.trim();
        if (textResponse) {
            throw new Error(`Image generation failed: ${textResponse}`);
        }
        throw new Error('Image generation failed. The model did not return any images.');
    }

    return generatedImages;
};

/**
 * Generates 4 images based on a combination of input images, a reference image, and textual descriptions.
 * All 4 images will share the same pose, but each will have a unique, randomized camera angle.
 */
export const generateImage = async (params: GenerationParams): Promise<GeneratedImage[]> => {
    const NUM_IMAGES_TO_GENERATE = 4;
    const generationPromises: Promise<GeneratedImage[]>[] = [];

    // Get 4 unique random shot angles to ensure variety
    const selectedAngles = shuffleArray(allShotAngles).slice(0, NUM_IMAGES_TO_GENERATE);
    
    // If there aren't enough unique angles, fill up with random ones
    while (selectedAngles.length < NUM_IMAGES_TO_GENERATE) {
        selectedAngles.push(getRandomItem(allShotAngles));
    }

    for (let i = 0; i < NUM_IMAGES_TO_GENERATE; i++) {
        // Create a unique set of parameters for each image.
        // The pose (hand, leg, head) is kept consistent from the user's selection in `params`.
        // Only the camera angle is varied for each image.
        const variedParams: GenerationParams = {
            ...params,
            shotAngle: selectedAngles[i],
        };
        
        // Each call to generateSingleImage is an async operation, so we push the promise to the array
        generationPromises.push(generateSingleImage(variedParams));
    }

    // Await all promises to resolve in parallel. If one fails, Promise.all will reject.
    const imageSets = await Promise.all(generationPromises);

    // Flatten the array of arrays into a single array of images and return
    return imageSets.flat();
};


/**
 * Creates a high-quality, standardized, full-body character reference image from a source image.
 * This aims to capture 100% of the character's likeness, physique, and spirit in a neutral pose.
 */
export const createFaceImage = async (image: { base64Image: string; mimeType: string }): Promise<GeneratedImage> => {
    const prompt = `You are a master character concept artist. From the provided image of a person, create a definitive, full-body character reference image. Your task is to generate a new image where the person is standing in a neutral, relaxed, forward-facing pose (A-pose). It is absolutely critical that you preserve 100% of the original person's facial features, facial expression, spirit ("thần thái"), body shape, and physique ("vóc dáng"). Do not change the person. The goal is to standardize the pose for a reference sheet, not to alter the character's identity. The output must be an ultra-high-resolution (8K equivalent), photorealistic image with neutral studio lighting. Replace the original background with a simple, non-distracting, light-grey studio background. Return ONLY the final generated image without any text.`;

    const imagePart = {
        inlineData: {
            data: image.base64Image,
            mimeType: image.mimeType,
        }
    };
    
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    if (response.candidates && response.candidates[0]?.content?.parts) {
        const imageResultPart = response.candidates[0].content.parts.find(p => p.inlineData);
        if (imageResultPart && imageResultPart.inlineData) {
            return {
                id: `ref-${Date.now()}`,
                src: `data:${imageResultPart.inlineData.mimeType};base64,${imageResultPart.inlineData.data}`,
            };
        }
    }

    const textResponse = response.text?.trim();
    if (textResponse) {
        throw new Error(`Reference image creation failed: ${textResponse}`);
    }
    throw new Error('Could not create reference image. The model did not return an image.');
};


/**
 * Describes an image to generate a text prompt for either character style or scenery.
 */
export const describeImage = async (image: { base64Image: string; mimeType: string }, type: 'characterStyle' | 'scenery'): Promise<string> => {
    let prompt = '';
    if (type === 'characterStyle') {
        prompt = 'Analyze the provided image and describe the person\'s pose, clothing style, and overall aesthetic in a detailed and descriptive prompt. This prompt should be suitable for regenerating a similar character in a new image. Describe body posture, leg and arm positions, head angle, clothing details (type, color, texture), and any accessories. Be concise, direct, and use comma-separated keywords if possible.';
    } else if (type === 'scenery') {
        prompt = 'Analyze the provided image of a scene and describe the environment in a detailed and descriptive prompt. This prompt should be suitable for regenerating a similar background or setting. Describe the location, time of day, lighting, atmosphere, key elements (e.g., buildings, nature), and overall color palette. Be concise, direct, and use comma-separated keywords if possible.';
    } else {
        throw new Error('Invalid description type provided.');
    }

    const imagePart = {
        inlineData: {
            data: image.base64Image,
            mimeType: image.mimeType,
        }
    };
    
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
    });
    
    const description = response.text;
    if (description) {
        return description.trim();
    }
    
    throw new Error('Could not describe image. The model did not return a description.');
};

/**
 * Performs a face swap between two images.
 */
export const swapFaces = async (
    sourceImage: { base64Image: string; mimeType: string },
    targetImage: { base64Image: string; mimeType: string }
): Promise<GeneratedImage> => {
    const prompt = `You are a world-class digital artist specializing in hyper-realistic photo manipulation. Your task is to perform a seamless face swap.

**CRITICAL INSTRUCTIONS:**
1.  **SOURCE FACE IMAGE:** This image provides the face to be used. You must extract the face from this person and preserve **100% of their facial features, identity, expression, and skin tone.** This is the face that will appear in the final result.
2.  **TARGET IMAGE:** This image provides the body, pose, clothing, hair, and background scene. You must use everything from this image **EXCEPT for the person's head/face.**
3.  **YOUR TASK:** Perfectly blend the face from the "SOURCE FACE IMAGE" onto the body in the "TARGET IMAGE". The final result should be a single, cohesive, and photorealistic image. The lighting on the swapped face must match the lighting of the target scene. There should be no visible seams or artifacts.

Return ONLY the final, manipulated image. Do not include any text or explanations.`;

    const parts: Part[] = [
        { text: prompt },
        { text: "\n--- SOURCE FACE IMAGE ---" },
        { inlineData: { data: sourceImage.base64Image, mimeType: sourceImage.mimeType } },
        { text: "\n--- TARGET IMAGE ---" },
        { inlineData: { data: targetImage.base64Image, mimeType: targetImage.mimeType } }
    ];

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: { parts: parts },
        config: {
            responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
    });

    if (response.candidates && response.candidates[0]?.content?.parts) {
        const imageResultPart = response.candidates[0].content.parts.find(p => p.inlineData);
        if (imageResultPart && imageResultPart.inlineData) {
            return {
                id: `swap-${Date.now()}`,
                src: `data:${imageResultPart.inlineData.mimeType};base64,${imageResultPart.inlineData.data}`,
            };
        }
    }

    const textResponse = response.text?.trim();
    if (textResponse) {
        throw new Error(`Face swap failed: ${textResponse}`);
    }
    throw new Error('Could not swap faces. The model did not return an image.');
};