<script lang="ts">
	import { Motion } from 'svelte-motion';
	import { cn } from '#lib/utils/cn.js';

	interface Props {
		words: string;
		class?: string;
		wordClass?: string;
	}

	let { words, class: className = '', wordClass = '' }: Props = $props();

	const variants = {
		visible: (i: number) => ({
			opacity: 1,
			transition: {
				delay: i * 0.08,
				duration: 0.7
			}
		}),
		hidden: { opacity: 0 }
	};
</script>

<div class={cn(className)}>
	<Motion let:motion custom={0} {variants} initial="hidden" animate="visible">
		<div use:motion>
			{#each words.split(/\s+/).filter(Boolean) as word, idx (`${word}-${idx}`)}
				<Motion let:motion {variants} custom={idx + 1} initial="hidden" animate="visible">
					<span use:motion class={cn(wordClass)}>
						{word}
					</span>
					&nbsp;
				</Motion>
			{/each}
		</div>
	</Motion>
</div>
