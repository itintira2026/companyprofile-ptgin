-- Ensure at least 6 dummy testimonials exist for the public marquee
insert into public.testimonials (author_name, role_or_branch, rating, message, is_published)
select v.author_name, v.role_or_branch, v.rating, v.message, true
from (
	values
		(
			'Hendra Wijaya',
			'Nasabah KC Teluk Dalam BJM',
			5,
			'Proses pemeriksaan laptop sangat cepat dan transparan. Petugas menjelaskan biaya serta tenor dengan jelas tanpa ada biaya tersembunyi.'
		),
		(
			'Siti Rahmawati',
			'Nasabah KCP Antasari',
			5,
			'Pelayanannya ramah dan profesional. Saat butuh dana mendadak untuk usaha, gadai kendaraan di GIN cair di hari yang sama.'
		),
		(
			'M. Rizky Pratama',
			'Nasabah KCK Kayutangi',
			5,
			'Lokasi cabang mudah dijangkau dan barang elektronik saya terjaga dengan sangat baik sampai waktu penebusan. Sangat direkomendasikan.'
		),
		(
			'Dewi Anggraini',
			'Nasabah KCK Perdagangan',
			5,
			'Gadai HP untuk modal tambahan toko prosesnya tidak sampai 15 menit. Taksirannya fair dan adminnya sangat membantu.'
		),
		(
			'Ahmad Fauzan',
			'Nasabah KCK Sungai Lulut',
			5,
			'Sudah beberapa kali transaksi gadai BPKB motor di GIN. Amanah, jelas aturannya, dan perpanjangan tenor sangat fleksibel.'
		),
		(
			'Nadia Putri Lestari',
			'Nasabah KC Gerilya',
			5,
			'Kamera DSLR saya disimpan rapi dan tersegel aman selama masa gadai. Ruang pelayanannya juga nyaman dan bersih.'
		)
) as v(author_name, role_or_branch, rating, message)
where not exists (
	select 1
	from public.testimonials t
	where t.author_name = v.author_name
);
