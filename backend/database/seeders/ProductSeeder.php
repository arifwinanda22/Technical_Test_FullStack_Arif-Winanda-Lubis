<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => 'Paket Nasi Goreng Spesial Lily',
                'category' => 'Nasi Box',
                'price' => 32000,
                'stock' => 25,
                'description' => 'Nasi goreng bumbu rempah khas Lily dengan ayam suwir, telur mata sapi, acar segar, dan kerupuk udang.',
                'image_url' => '/images/Fried_Rice.jpg',
            ],
            [
                'name' => 'Bento Ayam Teriyaki & Salad',
                'category' => 'Nasi Box',
                'price' => 38000,
                'stock' => 18,
                'description' => 'Nasi putih hangat dengan potongan ayam panggang saus teriyaki wijen dan salad sayuran segar.',
                'image_url' => '/images/Meal2.jpg',
            ],
            [
                'name' => 'Paket Healthy Bowl Sayur & Protein',
                'category' => 'Healthy Menu',
                'price' => 42000,
                'stock' => 12,
                'description' => 'Menu seimbang rendah kalori berisi tumis sayuran organik, dada ayam panggang, dan saus wijen sangrai.',
                'image_url' => '/images/Meal3.jpg',
            ],
            [
                'name' => 'Paket Katering Rapat Eksekutif',
                'category' => 'Paket Rapat',
                'price' => 55000,
                'stock' => 15,
                'description' => 'Paket lengkap untuk acara kantor: menu utama, lauk pendamping, tumis buncis, buah potong, dan air mineral.',
                'image_url' => '/images/Meal5.jpg',
            ],
            [
                'name' => 'Platter Spesial Acara Keluarga (5 Porsi)',
                'category' => 'Prasmanan',
                'price' => 185000,
                'stock' => 4,
                'description' => 'Sajian porsi besar untuk 5 orang lengkap dengan lauk utama pilihan, sambal khas, dan pelengkap hangat.',
                'image_url' => '/images/Meal8.jpg',
            ],
            [
                'name' => 'Tumis Sayuran Organik Segar',
                'category' => 'Healthy Menu',
                'price' => 24000,
                'stock' => 20,
                'description' => 'Pilihan sayur mayur segar harian yang ditumis ringan dengan bawang putih dan minyak zaitun.',
                'image_url' => '/images/vegetables.jpg',
            ],
            [
                'name' => 'Dimsum Goreng Keju Lumer (Isi 6)',
                'category' => 'Snack & Dimsum',
                'price' => 28000,
                'stock' => 3,
                'description' => 'Signature snack dimsum ayam udang renyah di luar dengan isian keju mozzarella lumer dan saus cocol.',
                'image_url' => '/images/DimsumKejuLumer.jpeg',
            ],
            [
                'name' => 'Paket Nasi Liwet Komplit Harian',
                'category' => 'Nasi Box',
                'price' => 36000,
                'stock' => 0,
                'description' => 'Nasi liwet gurih daun salam dengan ayam goreng lengkuas, tahu tempe bacem, dan sambal terasi.',
                'image_url' => '/images/Meal2.jpg',
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}