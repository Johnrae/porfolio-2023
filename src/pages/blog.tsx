import Nav from '@/components/dom/Nav'

export default function BlogPage() {
  return (
    <div className='min-h-dvh flex flex-col lg:block bg-white text-black font-mono pb-21 lg:pb-12'>
      <Nav />
      <main className='w-full max-w-4xl mx-auto px-5 sm:px-8 pt-16 sm:pt-32'>
        <div className='bg-[#f3f3f4] flex items-baseline gap-4 sm:gap-6 px-4 sm:px-6 py-3 mb-6'>
          <span className='text-xs tracking-[0.25em] uppercase'>SECTION:</span>
          <span className='text-2xl'>Blog</span>
        </div>
        <div className='pl-4 sm:pl-10 flex flex-col gap-3'>
          <p className='text-sm leading-relaxed'>Coming soon.</p>
          <p className='text-xs text-zinc-400 tracking-widest uppercase'>No posts yet</p>
        </div>
      </main>
      <footer className='mt-auto lg:mt-0 lg:fixed lg:bottom-0 lg:left-0 lg:right-0 bg-[#3dff23] flex flex-col lg:flex-row lg:items-center lg:justify-between px-5 lg:px-12 py-2 text-black text-xs tracking-wider'>
        <span className='py-3.5 lg:py-0'>[0] I write react code</span>
        <a className='py-3.5 lg:py-0' href='https://github.com/johnrae'>
          [1] github.com/johnrae
        </a>
        <a className='py-3.5 lg:py-0' href='tel:+16783155015'>
          [2] 678-315-5015
        </a>
        <a className='py-3.5 lg:py-0' href='mailto:john.rae23@gmail.com'>
          [3] john.rae23@gmail.com
        </a>
      </footer>
    </div>
  )
}

export async function getStaticProps() {
  return { props: { title: 'Blog — John Rae' } }
}
