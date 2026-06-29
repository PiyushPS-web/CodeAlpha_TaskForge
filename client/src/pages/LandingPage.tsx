import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    // Add Google Fonts link tags to head
    const linkFonts1 = document.createElement('link');
    linkFonts1.rel = 'stylesheet';
    linkFonts1.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap';
    linkFonts1.id = 'landing-google-fonts';
    document.head.appendChild(linkFonts1);

    // Add Material Symbols link tag
    const linkIcons = document.createElement('link');
    linkIcons.rel = 'stylesheet';
    linkIcons.href = 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap';
    linkIcons.id = 'landing-material-symbols';
    document.head.appendChild(linkIcons);

    // Custom CSS style injection matching the Stitch Design
    const style = document.createElement('style');
    style.id = 'landing-stitch-styles';
    style.innerHTML = `
      body.landing-active {
        background-color: #f8f9ff;
        color: #0b1c30;
        font-family: 'Inter', sans-serif;
      }
      .font-display-lg {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 64px;
        line-height: 1.1;
        letter-spacing: -0.02em;
        font-weight: 800;
      }
      .font-display-sm {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 40px;
        line-height: 1.2;
        letter-spacing: -0.01em;
        font-weight: 700;
      }
      .font-headline-lg {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 32px;
        line-height: 1.3;
        font-weight: 700;
      }
      .font-headline-lg-mobile {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 24px;
        line-height: 1.3;
        font-weight: 700;
      }
      .font-label-sm {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 12px;
        line-height: 1;
        font-weight: 600;
      }
      .font-label-md {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 14px;
        line-height: 1;
        letter-spacing: 0.02em;
        font-weight: 500;
      }
      .font-body-lg {
        font-family: 'Inter', sans-serif;
        font-size: 18px;
        line-height: 1.6;
        font-weight: 400;
      }
      .font-body-md {
        font-family: 'Inter', sans-serif;
        font-size: 16px;
        line-height: 1.5;
        font-weight: 400;
      }
      .glass-card {
        background: rgba(255, 255, 255, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.4);
        box-shadow: 0 4px 40px rgba(0, 122, 255, 0.05);
        transition: all 0.3s cubic-bezier(0.23, 1, 0.32, 1);
      }
      .glass-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 48px rgba(0, 122, 255, 0.08);
      }
      .material-symbols-outlined {
        font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
      }
      .active-dot {
        width: 8px;
        height: 8px;
        background: #0070eb;
        border-radius: 50%;
        display: inline-block;
        margin-right: 8px;
      }
      .step-connector {
        border-top: 2px dashed #c5c6cd;
      }
    `;
    document.head.appendChild(style);
    document.body.classList.add('landing-active');

    // Interactivity for glass card movements
    const handleMouseMove = (e: MouseEvent) => {
      const card = (e.currentTarget as HTMLElement);
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    };

    const cards = document.querySelectorAll('.glass-card');
    cards.forEach(card => {
      card.addEventListener('mousemove', handleMouseMove as any);
    });

    return () => {
      const styleEl = document.getElementById('landing-stitch-styles');
      if (styleEl) styleEl.remove();
      const fontsEl = document.getElementById('landing-google-fonts');
      if (fontsEl) fontsEl.remove();
      const symbolsEl = document.getElementById('landing-material-symbols');
      if (symbolsEl) symbolsEl.remove();
      document.body.classList.remove('landing-active');
      cards.forEach(card => {
        card.removeEventListener('mousemove', handleMouseMove as any);
      });
    };
  }, []);

  return (
    <div className="bg-[#f8f9ff] text-[#0b1c30] font-body-md overflow-x-hidden min-h-screen flex flex-col">
      
      {/* ─── FIXED NAVIGATION BAR ─── */}
      <header className="fixed top-0 w-full z-[100] border-b border-white/40 bg-[#f8f9ff]/70 backdrop-blur-xl shadow-sm">
        <div className="flex justify-between items-center px-4 md:px-10 h-20 max-w-[1440px] mx-auto">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <span className="material-symbols-outlined text-[#0b1c30] text-3xl">rocket_launch</span>
            <span className="font-display-lg text-2xl font-extrabold text-[#0b1c30]">TaskForge</span>
          </div>
          
          <nav className="hidden md:flex gap-6 items-center">
            <a className="text-[#0058bc] font-bold border-b-2 border-[#0058bc] font-label-md text-sm" href="#">Home</a>
            <a className="text-[#44474d] hover:text-black transition-colors font-label-md text-sm" href="#features">Features</a>
          </nav>
          
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="hidden md:block text-[#44474d] font-label-md text-sm px-4 py-2 hover:bg-slate-200/50 rounded-lg transition-all"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="bg-[#0058bc] text-white px-6 py-3 rounded-full font-label-md text-sm scale-95 active:scale-90 transition-transform shadow-lg shadow-[#0058bc]/20"
                >
                  Workspace
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="hidden md:block text-[#44474d] font-label-md text-sm px-4 py-2 hover:bg-slate-200/50 rounded-lg transition-all"
                >
                  Log in
                </button>
                <button
                  onClick={() => navigate('/register')}
                  className="bg-[#0058bc] text-white px-6 py-3 rounded-full font-label-md text-sm scale-95 active:scale-90 transition-transform shadow-lg shadow-[#0058bc]/20"
                >
                  Get Started Free
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ─── MAIN CONTENT ─── */}
      <main className="pt-32 flex-grow">
        
        {/* Hero Section */}
        <section className="max-w-[1440px] mx-auto px-4 md:px-10 mb-20 overflow-hidden">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-[#dce9ff]/60 backdrop-blur px-4 py-2 rounded-full border border-white/50">
                <span className="material-symbols-outlined text-[#0058bc] text-sm">auto_awesome</span>
                <span className="text-[#0058bc] font-label-sm text-xs uppercase tracking-wider">Plan. Collaborate. Achieve.</span>
              </div>
              
              <h1 className="font-display-lg text-4xl md:text-6xl text-[#0b1c30] max-w-xl">
                Organize Projects. <br />
                Manage Tasks. <br />
                <span className="text-[#0058bc]">Achieve More.</span>
              </h1>
              
              <p className="text-[#44474d] font-body-lg text-lg max-w-lg leading-relaxed">
                TaskForge helps teams plan, collaborate, and deliver projects efficiently — all in one place.
              </p>
              
              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  onClick={() => navigate('/register')}
                  className="bg-[#0058bc] text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 hover:shadow-xl hover:shadow-[#0058bc]/30 transition-all"
                >
                  Get Started Free
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
              
              <div className="flex items-center gap-4 pt-4">
                <div className="flex -space-x-3">
                  <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-[#cbdbf5]">
                    <img className="w-full h-full object-cover" alt="User avatar 1" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDNztHBVDCSw-S1V5SJ6gzZ4RvkQgvk7BaiGXWsN7i7j2Ft2fvY62Ryl4nUELMVvtHeyk1QNB8je1H9gxb5EtuWxV1dU-Ky8BVYuOHxo5xMr2-vsObZ_bRqVivY77XIbFrDXOguNMziZWL4oxXKsyoPKoAajEkd4vKt-zX3sIE5XUrwFaNtH5ZQB0xhMpuDRAfBCLbvoTlRFWVVlxi98EkLnoyTjZwataxpk0w74ZZ4NZRzFCxuE8dZ2uBYYLRTVxdZFdq96XzdFaYf" />
                  </div>
                  <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-[#cbdbf5]">
                    <img className="w-full h-full object-cover" alt="User avatar 2" src="https://lh3.googleusercontent.com/aida-public/AB6AXuATeQsSv9YIaxpsmhDjfIqKfPqzxPp8Oa1sEAchFoFo0QFyIZnWIOiBH0M1CflmpLVghtJ32YoIZ4LRSLDTF3JRPQW_pbCefo0f5rIWJXPg1L_0tSlL2ktAqwU8wjGzT950U8mft2EaTcD0GExF4in4L-6A85JFfFgWlCX8yQUpRCukq0DoWv2MHGhHzcX7RUR22cQ02yZlIJmDy_3WUhdxDGYrPjwLGsdHiVxbYwFuytgAxUNTRMOzpXbPtuOjDsveCHd1OiCCjiNo" />
                  </div>
                  <div className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-[#cbdbf5]">
                    <img className="w-full h-full object-cover" alt="User avatar 3" src="https://lh3.googleusercontent.com/aida-public/AB6AXuB9MSJ_PEqPNS-hxmViQdDSdNQQkJLQUbEKTm6-rTrZQveRi8C5UTBYIn8UEHI4YYsXEm-7QvBxlX4FAvz-3_Em4S5Sfh47oMLmtEjSrCABKV-RA5AydHW0a-KekpWiVf7_aDPdHNeL653x9edrKSCndpIlxg-1X37HAKC50UL1c8H2Xf9J_JZqSTiaTegyMPwPP_XUQT1UoaABmsBiGQ972jwVh-U7TXEL0vO70Btiyudei70NGwb1MOmnmy0KdBrHNYP1sDSvDcPJ" />
                  </div>
                  <div className="w-10 h-10 rounded-full bg-[#0058bc] flex items-center justify-center border-2 border-white text-white text-xs font-bold">+2K</div>
                </div>
                <p className="text-[#44474d] font-label-md text-sm">Join 2,000+ teams already building with TaskForge</p>
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute -top-20 -right-20 w-80 h-80 bg-[#0058bc]/10 rounded-full blur-3xl -z-10"></div>
              <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-[#0d1c32]/5 rounded-full blur-3xl -z-10"></div>
              <div className="glass-card rounded-3xl p-4 md:p-6 overflow-hidden">
                <img className="rounded-xl shadow-2xl w-full" alt="TaskForge SaaS Dashboard Mockup" src="https://lh3.googleusercontent.com/aida-public/AB6AXuCbzC5dtZWQoOtxNGYjC5sixL6Ugw1czapdCE3Th86dZfF36RBTSq922cnALu22H8CLLK6zKy6DRsdUwCKXMC5sUsgLVvGpzyNH0719v_AWNUOJRtRXY31Reeu-ruDQW4V1Yrqda-af-t1GLLfu1D6BHBu3uGTTKqJ4ax2l8OXQim_ILn7oUPG1ASIB1nx-48B8FtbjVdsXXPqHDsBgw9ow02CGAvox0N6JxX_ZySYI2L-0_j4VuRV9qm3QMykVkHGQ5TyWvyZ9xKCM" />
              </div>
            </div>
          </div>
        </section>

        {/* Spacer */}
        <div className="mb-20"></div>

        {/* Feature Grid */}
        <section id="features" className="max-w-[1440px] mx-auto px-4 md:px-10 mb-20 scroll-mt-24">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-block bg-[#0058bc]/10 text-[#0058bc] font-label-sm text-xs uppercase tracking-widest px-4 py-1 rounded-full mb-3">Powerful Features</div>
            <h2 className="font-display-sm text-3xl md:text-4xl mb-3 text-[#0b1c30]">Everything your team needs to succeed</h2>
            <p className="text-[#44474d] font-body-lg text-lg">TaskForge comes packed with features that help you manage projects, track progress, and collaborate seamlessly.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div className="glass-card p-10 rounded-[2rem] flex flex-col gap-6">
              <div className="w-14 h-14 bg-[#e5eeff] rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-[#0058bc] text-3xl">account_tree</span>
              </div>
              <div>
                <h3 className="font-headline-lg text-2xl mb-2">Project Management</h3>
                <p className="text-[#44474d] font-body-md text-sm">Create projects, set milestones, and track progress in real-time with comprehensive tools.</p>
              </div>
            </div>
            
            {/* Feature 2 */}
            <div className="glass-card p-10 rounded-[2rem] flex flex-col gap-6">
              <div className="w-14 h-14 bg-[#e5eeff] rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-[#0058bc] text-3xl">task_alt</span>
              </div>
              <div>
                <h3 className="font-headline-lg text-2xl mb-2">Task Management</h3>
                <p className="text-[#44474d] font-body-md text-sm">Assign tasks, set due dates, and organize with ease using our intuitive task board.</p>
              </div>
            </div>
            
            {/* Feature 3 */}
            <div className="glass-card p-10 rounded-[2rem] flex flex-col gap-6">
              <div className="w-14 h-14 bg-[#e5eeff] rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-[#0058bc] text-3xl">groups</span>
              </div>
              <div>
                <h3 className="font-headline-lg text-2xl mb-2">Team Collaboration</h3>
                <p className="text-[#44474d] font-body-md text-sm">Communicate, share updates, and collaborate in one place to keep everyone aligned.</p>
              </div>
            </div>
            
            {/* Feature 4 */}
            <div className="glass-card p-10 rounded-[2rem] flex flex-col gap-6">
              <div className="w-14 h-14 bg-[#e5eeff] rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-[#0058bc] text-3xl">view_kanban</span>
              </div>
              <div>
                <h3 className="font-headline-lg text-2xl mb-2">Kanban Boards</h3>
                <p className="text-[#44474d] font-body-md text-sm">Visualize workflows and manage tasks with drag &amp; drop flexibility across board columns.</p>
              </div>
            </div>
            
            {/* Feature 5 */}
            <div className="glass-card p-10 rounded-[2rem] flex flex-col gap-6">
              <div className="w-14 h-14 bg-[#e5eeff] rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-[#0058bc] text-3xl">calendar_month</span>
              </div>
              <div>
                <h3 className="font-headline-lg text-2xl mb-2">Calendar View</h3>
                <p className="text-[#44474d] font-body-md text-sm">See deadlines and important events at a glance with a master project calendar.</p>
              </div>
            </div>
            
            {/* Feature 6 */}
            <div className="glass-card p-10 rounded-[2rem] flex flex-col gap-6">
              <div className="w-14 h-14 bg-[#e5eeff] rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-[#0058bc] text-3xl">monitoring</span>
              </div>
              <div>
                <h3 className="font-headline-lg text-2xl mb-2">Reports &amp; Analytics</h3>
                <p className="text-[#44474d] font-body-md text-sm">Get insights into productivity and project performance with data-driven reports.</p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="max-w-[1440px] mx-auto px-4 md:px-10 py-20">
          <div className="text-center mb-12">
            <div className="inline-block bg-[#0058bc]/10 text-[#0058bc] font-label-sm text-xs uppercase tracking-widest px-4 py-1 rounded-full mb-3">How it works</div>
            <h2 className="font-display-sm text-3xl md:text-4xl text-[#0b1c30]">Get started in 3 simple steps</h2>
          </div>
          
          <div className="flex flex-col md:flex-row gap-12 relative">
            {/* Step 1 */}
            <div className="flex-1 flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-[#0d1c32] text-white rounded-full flex items-center justify-center text-2xl font-bold z-10 relative">1</div>
                <div className="absolute inset-0 bg-[#0058bc] blur-lg opacity-20 animate-pulse"></div>
              </div>
              <h4 className="font-headline-lg text-xl mb-2">Create Your Workspace</h4>
              <p className="text-[#44474d] font-body-md text-sm max-w-xs">Sign up and create a workspace for your team in seconds. No credit card required.</p>
            </div>
            
            <div className="hidden md:block absolute top-10 left-[25%] right-[25%] step-connector -z-10"></div>
            
            {/* Step 2 */}
            <div className="flex-1 flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-[#0d1c32] text-white rounded-full flex items-center justify-center text-2xl font-bold z-10 relative">2</div>
                <div className="absolute inset-0 bg-[#0058bc] blur-lg opacity-20"></div>
              </div>
              <h4 className="font-headline-lg text-xl mb-2">Add Projects &amp; Tasks</h4>
              <p className="text-[#44474d] font-body-md text-sm max-w-xs">Create projects, break them down into tasks, and assign to your team members.</p>
            </div>
            
            <div className="hidden md:block absolute top-10 right-[25%] left-[25%] step-connector -z-10"></div>
            
            {/* Step 3 */}
            <div className="flex-1 flex flex-col items-center text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-[#0d1c32] text-white rounded-full flex items-center justify-center text-2xl font-bold z-10 relative">3</div>
                <div className="absolute inset-0 bg-[#0058bc] blur-lg opacity-20"></div>
              </div>
              <h4 className="font-headline-lg text-xl mb-2">Collaborate &amp; Achieve</h4>
              <p className="text-[#44474d] font-body-md text-sm max-w-xs">Work together, track progress in real-time, and achieve your project goals together.</p>
            </div>
          </div>
        </section>



      </main>

      {/* ─── FOOTER ─── */}
      <footer className="bg-white py-16 border-t border-[#c5c6cd]/10">
        <div className="max-w-[1440px] mx-auto px-4 md:px-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-[#0058bc] text-2xl">rocket_launch</span>
              <span className="text-xl font-bold text-[#0b1c30]">TaskForge</span>
            </div>
            <p className="text-[#44474d] font-body-md text-sm max-w-xs">The all-in-one workspace for high-growth teams.</p>
          </div>
          <div className="flex flex-wrap gap-6">
            <a className="text-[#44474d] hover:text-[#0058bc] transition-colors duration-200 font-label-sm text-sm" href="#features">Features</a>
          </div>
        </div>
        <div className="max-w-[1440px] mx-auto px-4 md:px-10 pt-6 mt-6 border-t border-[#c5c6cd]/5">
          <p className="text-[#7f848e] font-label-sm text-xs">© 2026 TaskForge. All rights reserved.</p>
        </div>
      </footer>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 w-full z-50 rounded-t-xl bg-[#f8f9ff]/80 backdrop-blur-2xl border-t border-white/20 shadow-xl">
        <div className="flex justify-around items-center h-16 px-4">
          <div
            onClick={() => navigate('/')}
            className="flex flex-col items-center justify-center text-[#0058bc] font-bold bg-[#0070eb]/10 rounded-full px-4 py-1 cursor-pointer"
          >
            <span className="material-symbols-outlined">home</span>
            <span className="font-label-sm text-xs">Home</span>
          </div>
          <div
            onClick={() => navigate('/projects')}
            className="flex flex-col items-center justify-center text-[#44474d] opacity-70 cursor-pointer"
          >
            <span className="material-symbols-outlined">grid_view</span>
            <span className="font-label-sm text-xs">Projects</span>
          </div>
          <div
            onClick={() => navigate('/my-tasks')}
            className="flex flex-col items-center justify-center text-[#44474d] opacity-70 cursor-pointer"
          >
            <span className="material-symbols-outlined">assignment_turned_in</span>
            <span className="font-label-sm text-xs">Tasks</span>
          </div>
          <div
            onClick={() => navigate('/dashboard')}
            className="flex flex-col items-center justify-center text-[#44474d] opacity-70 cursor-pointer"
          >
            <span className="material-symbols-outlined">account_circle</span>
            <span className="font-label-sm text-xs">Workspace</span>
          </div>
        </div>
      </nav>

    </div>
  );
}
