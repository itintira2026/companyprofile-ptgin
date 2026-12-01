<script lang="ts">
	interface Props {
		label: string;
		light?: boolean;
	}

	let { label, light = false }: Props = $props();
</script>

<p
	class="gin-eyebrow {light ? 'text-[#e6d3a7]' : 'text-[#1e6b50]'}"
>
	<span class="gin-eyebrow-bars" aria-hidden="true">
		<span></span>
		<span></span>
	</span>
	<span>{label}</span>
</p>
