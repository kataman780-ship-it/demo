export enum OutputQuality {
  Standard = 'standard',
  TwoK = '2k',
  FourK = '4k',
}

export enum ShotAngle {
  Default = 'default',
  EyeLevel = 'eye_level',
  LowAngle = 'low_angle',
  HighAngle = 'high_angle',
  BirdsEyeView = 'birds_eye_view',
  WormsEyeView = 'worms_eye_view',
  DutchAngle = 'dutch_angle',
  OverTheShoulder = 'over_the_shoulder',
  CloseUp = 'close_up',
  FullShot = 'full_shot',
}

export enum HandGesture {
  Default = 'default',
  Waving = 'waving',
  Pointing = 'pointing',
  ThumbsUp = 'thumbs_up',
  PeaceSign = 'peace_sign',
  Fist = 'fist',
  OpenPalm = 'open_palm',
  HandsInPockets = 'hands_in_pockets',
}

export enum LegGesture {
    Default = 'default',
    Standing = 'standing',
    Walking = 'walking',
    Running = 'running',
    Sitting = 'sitting',
    Kneeling = 'kneeling',
    LegsCrossed = 'legs_crossed',
}

export enum HeadPose {
    Default = 'default',
    LookingForward = 'looking_forward',
    LookingAway = 'looking_away',
    Tilted = 'tilted',
    LookingUp = 'looking_up',
    LookingDown = 'looking_down',
}

export interface UploadedFile {
  src: string;
  mimeType: string;
}

export interface GenerationParams {
  images: Array<{
    base64Image: string;
    mimeType: string;
  }>;
  referenceImage: {
    base64Image: string;
    mimeType: string;
  } | null;
  description: string;
  sceneryDescription: string;
  removeBackground: boolean;
  outputQuality: OutputQuality;
  shotAngle: ShotAngle;
  handGesture: HandGesture;
  legGesture: LegGesture;
  headPose: HeadPose;
}

export interface GeneratedImage {
    id: string;
    src: string;
}