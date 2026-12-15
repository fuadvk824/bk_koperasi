import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';
import { ChartNoAxesCombined, ShieldCheck, Users, Zap } from 'lucide-react';

export default function Welcome({ canRegister = true }: { canRegister?: boolean }) {
    const { auth } = usePage().props;

    const features = [
        {
            icon: ShieldCheck,
            title: 'Aman & Terpercaya',
            description: 'Informasi dan data anggota dikelola melalui sistem koperasi.',
        },
        {
            icon: Zap,
            title: 'Akses Mudah',
            description: 'Akses informasi simpanan dan pinjaman secara praktis.',
        },
        {
            icon: ChartNoAxesCombined,
            title: 'Transparan',
            description: 'Pantau informasi dan riwayat transaksi koperasi.',
        },
        {
            icon: Users,
            title: 'Untuk Semua Anggota',
            description: 'Berbagai informasi dan layanan koperasi dalam satu platform.',
        },
    ];

    return (
        <>
            <Head title="Koperasi Sejahtera">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700,800" rel="stylesheet" />
            </Head>

            <main className="min-h-dvh w-full overflow-x-hidden bg-[#020617] font-['Instrument_Sans'] text-white">
                <section
                    className="relative flex min-h-dvh flex-col bg-[#065F46] bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: "url('/images/modern-koperasi-hero.png')",
                    }}
                >
                    <header className="relative z-20 mx-auto flex w-full max-w-[1600px] shrink-0 items-center justify-between px-5 py-5 sm:px-10 sm:py-6 lg:px-16">
                        <Link href="/" className="flex items-center">
                            <img
                                src="/logo/logodark.png"
                                alt="Koperasi Sejahtera"
                                className="h-10 w-auto object-contain sm:h-14"
                            />
                        </Link>

                        <nav className="flex items-center gap-3 text-sm font-semibold sm:gap-4">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="rounded-xl border-2 border-white bg-white px-5 py-2.5 text-emerald-950 shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-100 sm:px-6"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="rounded-xl border-2 border-white bg-white/10 px-5 py-2.5 text-white shadow-md backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-emerald-950 sm:px-6"
                                    >
                                        Log in
                                    </Link>

                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="rounded-xl border-2 border-emerald-300 bg-emerald-400 px-5 py-2.5 font-bold text-emerald-950 shadow-lg shadow-emerald-950/30 transition duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-emerald-300 sm:px-6"
                                        >
                                            Register
                                        </Link>
                                    )}
                                </>
                            )}
                        </nav>
                    </header>

                    <div className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 items-center px-6 py-16 sm:px-10 lg:px-20 lg:py-12">
                        <div className="max-w-[650px]">
                            <h1 className="text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
                                Koperasi Sejahtera
                                <span className="mt-1 block bg-gradient-to-r from-emerald-400 via-emerald-300 to-green-200 bg-clip-text text-transparent">
                                    Lebih Digital, Lebih Dekat
                                </span>
                            </h1>

                            <p className="mt-6 max-w-[550px] text-base leading-7 text-white/95 sm:text-lg sm:leading-8">
                                Platform koperasi modern untuk memudahkan anggota dalam mengakses layanan, melihat informasi,
                                dan mengelola simpanan secara transparan dan real-time.
                            </p>

                            <div className="mt-8 flex flex-wrap items-center gap-4">
                                <Link
                                    href={auth.user ? dashboard() : login()}
                                    className="inline-flex items-center justify-center gap-3 rounded-full bg-[#10B981] px-7 py-3.5 font-bold text-[#020617] shadow-lg shadow-emerald-950/40 transition duration-300 hover:-translate-y-1 hover:bg-emerald-300"
                                >
                                    <span className="text-xl">→</span>
                                    Login Sekarang
                                </Link>

                                {canRegister && !auth.user && (
                                    <Link
                                        href={register()}
                                        className="inline-flex items-center justify-center gap-3 rounded-full border border-white/80 bg-[#020617]/30 px-7 py-3.5 font-semibold text-white backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white hover:text-emerald-950"
                                    >
                                        <span className="text-xl">♟</span>
                                        Daftar Anggota
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 mx-auto grid w-full max-w-[1500px] shrink-0 -translate-y-4 grid-cols-1 gap-4 px-6 pb-8 sm:grid-cols-2 sm:px-10 lg:-translate-y-8 lg:grid-cols-4 lg:px-12 lg:pb-10">
                        {features.map((feature) => (
                            <div
                                key={feature.title}
                                className="group flex items-center gap-4 rounded-2xl border border-emerald-400/40 bg-[#020617]/65 p-5 shadow-lg shadow-black/20 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:border-emerald-300 hover:bg-[#020617]/80"
                            >
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400/30 to-emerald-950/80 text-3xl shadow-inner shadow-emerald-300/20 transition group-hover:scale-110">
                                    <feature.icon size={28} strokeWidth={1.8} className="text-emerald-300" />
                                </div>

                                <div>
                                    <h3 className="text-base font-bold text-white">{feature.title}</h3>

                                    <p className="mt-1 text-sm leading-5 text-emerald-50/80">{feature.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </>
    );
}

// import { Head, Link, usePage } from '@inertiajs/react';
// import { dashboard, login, register } from '@/routes';

// export default function Welcome({ canRegister = true }: { canRegister?: boolean }) {
//     const { auth } = usePage().props;

//     return (
//         <>
//             <Head title="Welcome">
//                 <link rel="preconnect" href="https://fonts.bunny.net" />
//                 <link href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600" rel="stylesheet" />
//             </Head>
//             <div className="flex min-h-screen flex-col items-center bg-[#FDFDFC] p-6 text-[#1b1b18] lg:justify-center lg:p-8 dark:bg-[#0a0a0a]">
//                 <header className="mb-6 w-full text-sm not-has-[nav]:hidden lg:max-w-7xl">
//                     <nav className="flex items-center justify-between">

//                         <div className="flex items-center">
//                             <img src="/logo/long.png" alt="logo" width={120} className="block dark:hidden" />
//                             <img src="/logo/logodark.png" alt="logo dark" width={120} className="hidden dark:block" />
//                         </div>
//                         <div className="flex items-center gap-4">
//                             {auth.user ? (
//                                 <Link
//                                     href={dashboard()}
//                                     className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
//                                 >
//                                     Dashboard
//                                 </Link>
//                             ) : (
//                                 <>
//                                     <Link
//                                         href={login()}
//                                         className="inline-block rounded-sm border border-transparent px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#19140035] dark:text-[#EDEDEC] dark:hover:border-[#3E3E3A]"
//                                     >
//                                         Log in
//                                     </Link>
//                                     {canRegister && (
//                                         <Link
//                                             href={register()}
//                                             className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
//                                         >
//                                             Register
//                                         </Link>
//                                     )}
//                                 </>
//                             )}
//                         </div>
//                     </nav>
//                 </header>
//                 <div className="flex w-full items-center justify-center opacity-100 transition-opacity duration-750 lg:grow starting:opacity-0">
//                     <main className="flex w-full max-w-80 flex-col-reverse items-center lg:max-w-4xl lg:flex-row"></main>
//                 </div>
//                 <div className="hidden h-14.5 lg:block"></div>
//             </div>
//         </>
//     );
// }
