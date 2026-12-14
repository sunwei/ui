export type AgentRunFixtureKey = 'publishOff' | 'publishOn' | 'chatCollapsed' | 'noCallout';

export type AgentRunFixture = {
	publishEnabled: boolean;
	publishHint: string;
	chatCollapsed: boolean;
	showCallout: boolean;
	prompt: string;
	creditsLabel: string;
	previewUrl: string;
};

export const AGENT_RUN_FIXTURES: Record<AgentRunFixtureKey, AgentRunFixture> = {
	publishOff: {
		publishEnabled: false,
		publishHint: 'Nothing to publish yet. Every change starts as an agent run.',
		chatCollapsed: false,
		showCallout: true,
		prompt: 'Add a contact form',
		creditsLabel: '285 credits',
		previewUrl: 'https://mdfriday.com'
	},
	publishOn: {
		publishEnabled: true,
		publishHint: 'Publish this agent run to your live site.',
		chatCollapsed: false,
		showCallout: true,
		prompt: 'Improve the mobile layout for a better experience on phones.',
		creditsLabel: '240 credits',
		previewUrl: 'https://mdfriday.com'
	},
	chatCollapsed: {
		publishEnabled: false,
		publishHint: 'Nothing to publish yet. Every change starts as an agent run.',
		chatCollapsed: true,
		showCallout: true,
		prompt: 'Add a contact form',
		creditsLabel: '285 credits',
		previewUrl: 'https://mdfriday.com'
	},
	noCallout: {
		publishEnabled: false,
		publishHint: 'Nothing to publish yet. Every change starts as an agent run.',
		chatCollapsed: false,
		showCallout: false,
		prompt: 'Rewrite the hero copy',
		creditsLabel: '12 credits',
		previewUrl: 'https://mdfriday.com'
	}
};

export const AGENT_RUN_FIXTURE_LABELS: Record<AgentRunFixtureKey, string> = {
	publishOff: 'Agent · Publish off + callout',
	publishOn: 'Agent · Publish enabled',
	chatCollapsed: 'Agent · chat rail collapsed',
	noCallout: 'Agent · no callout / low credits'
};
