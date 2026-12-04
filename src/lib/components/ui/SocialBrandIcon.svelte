<script lang="ts">
	interface Props {
		platform: 'whatsapp' | 'instagram' | 'email' | 'facebook';
		class?: string;
	}

	let { platform, class: className = 'h-5 w-5' }: Props = $props();

	const iconSources: Record<Props['platform'], { src: string; alt: string }> = {
		whatsapp: {
			src: '/social-icon/whatsapp-icon-logo-svgrepo-com.svg',
			alt: 'Logo WhatsApp'
		},
		instagram: {
			src: '/social-icon/instagram-1-svgrepo-com.svg',
			alt: 'Logo Instagram'
		},
		email: {
			src: '/social-icon/gmail-svgrepo-com.svg',
			alt: 'Logo Email'
		},
		facebook: {
			src: '/social-icon/facebook-color-svgrepo-com.svg',
			alt: 'Logo Facebook'
		}
	};

	let currentIcon = $derived(iconSources[platform]);
</script>

<img
	src={currentIcon.src}
	alt={currentIcon.alt}
	loading="lazy"
	decoding="async"
	class="{className} object-contain"
/>
