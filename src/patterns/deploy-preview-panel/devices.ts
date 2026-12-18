export type PreviewDevice = {
	id: string;
	label: string;
	width: number;
	height: number;
};

export const DEFAULT_PREVIEW_DEVICES: PreviewDevice[] = [
	{ id: 'iphone-se', label: 'iPhone SE', width: 375, height: 667 },
	{ id: 'iphone-16', label: 'iPhone 16', width: 393, height: 852 },
	{ id: 'iphone-17', label: 'iPhone 17', width: 402, height: 874 },
	{ id: 'iphone-air', label: 'iPhone Air', width: 420, height: 912 },
	{ id: 'iphone-17-pro-max', label: 'iPhone 17 Pro Max', width: 440, height: 956 },
	{ id: 'pixel-10', label: 'Pixel 10', width: 412, height: 923 },
	{ id: 'galaxy-s25', label: 'Galaxy S25', width: 360, height: 780 }
];
