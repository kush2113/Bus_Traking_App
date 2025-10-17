export interface Profile {
    id: string;
    name: string;
    username: string;
    location: string;
    bio: string;
    followers: string;
    following: string;
    posts: string;
    avatar: string;
    isActive: boolean;
    joinDate: string;
    email: string;
    phone: string;
    uId: string;
}

export interface SocialLink {
    id: string;
    platform: string;
    url: string;
    icon: string;
    createdAt: string;
    updatedAt?: string;
    uId: string;
}

export interface Activity {
    id: string;
    type: string;
    description: string;
    icon: string;
    color: string;
    date: string;
    createdAt: string;
    updatedAt?: string;
    uId: string;
}

export interface Settings {
    receiveNotifications: boolean;
    pushNotifications: boolean;
    emailNotifications: boolean;
    biometricEnabled: boolean;
    autoSync: boolean;
}