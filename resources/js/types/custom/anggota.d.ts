export type Anggota = {
    id: number;
    nama: string;
    office_name: string;
    total_simpanan: number;
    total_pinjaman: number;
    total_angsuran: number;
    simpanan_wajib: number;
    simpanan_sukarela: number;
    simpanan_modal: number;
    simpanan_penarikan: number;
    sisa_simpanan: number;
    status: 'active' | 'inactive';
};