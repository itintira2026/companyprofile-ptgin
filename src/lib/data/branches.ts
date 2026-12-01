export interface Branch {
	shortName: string;
	name: string;
	phone: string;
	whatsapp: string;
	mapsUrl: string;
	image: string;
}

export const branches: Branch[] = [
	{
		shortName: 'Perdagangan',
		name: 'KCK Perdagangan',
		phone: '082152128998',
		whatsapp: '6282152128998',
		mapsUrl: 'https://maps.app.goo.gl/ea16ceBrnW8HxQDX7',
		image: '/foto-cabang/perdagangan.jpg'
	},
	{
		shortName: 'Antasari',
		name: 'KCP Antasari',
		phone: '082351470880',
		whatsapp: '6282351470880',
		mapsUrl: 'https://maps.app.goo.gl/sgUhaz1YK7guLTaW8',
		image: '/foto-cabang/antasari.jpg'
	},
	{
		shortName: 'Sungai Lulut',
		name: 'KCK Sungai Lulut',
		phone: '081348878553',
		whatsapp: '6281348878553',
		mapsUrl: 'https://maps.app.goo.gl/vUt1KQ86GVPtpKij7',
		image: '/foto-cabang/sungai-lulut.jpg'
	},
	{
		shortName: 'Kayutangi',
		name: 'KCK Kayutangi',
		phone: '082154589068',
		whatsapp: '6282154589068',
		mapsUrl: 'https://maps.app.goo.gl/uHKvDsjRRvvqWw9a8',
		image: '/foto-cabang/kayutangi.jpg'
	},
	{
		shortName: 'Sungai Andai',
		name: 'KCK Sungai Andai',
		phone: '085245568818',
		whatsapp: '6285245568818',
		mapsUrl:
			'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Sungai+Andai+Banjarmasin',
		image: '/foto-cabang/sungai-andai.jpg'
	},
	{
		shortName: 'Benua Anyar',
		name: 'KC Benua Anyar',
		phone: '082191962650',
		whatsapp: '6282191962650',
		mapsUrl:
			'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Benua+Anyar+Banjarmasin',
		image: '/foto-cabang/benua-anyar.jpg'
	},
	{
		shortName: 'Gerilya',
		name: 'KC Gerilya',
		phone: '085250545058',
		whatsapp: '6285250545058',
		mapsUrl:
			'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Gerilya+Banjarmasin',
		image: '/foto-cabang/gerilya.jpg'
	},
	{
		shortName: 'Cempaka Raya',
		name: 'KCK Cempaka Raya',
		phone: '083861259298',
		whatsapp: '6283861259298',
		mapsUrl:
			'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Cempaka+Raya+Banjarmasin',
		image: '/foto-cabang/cempaka-raya.jpg'
	},
	{
		shortName: 'Teluk Dalam BJM',
		name: 'KC Teluk Dalam BJM',
		phone: '082189749005',
		whatsapp: '6282189749005',
		mapsUrl:
			'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KC+Teluk+Dalam+BJM+Banjarmasin',
		image: '/foto-cabang/teluk-dalam.jpg'
	},
	{
		shortName: 'Pemurus',
		name: 'KCK Pemurus',
		phone: '082254096964',
		whatsapp: '6282254096964',
		mapsUrl:
			'https://www.google.com/maps/search/?api=1&query=Gadai+Intira+Nusantara+KCK+Pemurus+Banjarmasin',
		image: '/foto-cabang/pemurus.jpg'
	}
];

export function filterBranches(query: string, branchList: Branch[] = branches): Branch[] {
	const normalizedQuery = query.trim().toLocaleLowerCase();

	if (!normalizedQuery) {
		return branchList;
	}

	return branchList.filter((branch) => {
		const normalizedShortName = branch.shortName.toLocaleLowerCase();
		const normalizedName = branch.name.toLocaleLowerCase();

		return (
			normalizedShortName.includes(normalizedQuery) || normalizedName.includes(normalizedQuery)
		);
	});
}
