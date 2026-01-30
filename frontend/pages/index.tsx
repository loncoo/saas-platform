import React, { useState, useEffect } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';

const Home: NextPage = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-white selection:bg-primary-100 selection:text-primary-700">
      <Head>
        <title>智能工单平台 - 赋能制造业数字化转型</title>
        <meta name="description" content="新一代SaaS智能工单平台，集成生产调度、质量管理与外协协同，助力企业降本增效。" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Navigation */}
      <header className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'}`}>
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary-500/30">
              S
            </div>
            <span className={`text-xl font-bold tracking-tight ${scrolled ? 'text-gray-900' : 'text-gray-900 lg:text-white'}`}>智能工单平台</span>
          </div>
          
          <nav className="hidden md:flex items-center space-x-8">
            {['产品功能', '解决方案', '客户案例', '价格'].map((item) => (
              <a key={item} href="#" className={`text-sm font-medium hover:text-primary-500 transition-colors ${scrolled ? 'text-gray-600' : 'text-gray-300 hover:text-white'}`}>
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            <Link href="/login" className={`text-sm font-medium hover:text-primary-500 transition-colors ${scrolled ? 'text-gray-700' : 'text-gray-200 hover:text-white'}`}>
              登录
            </Link>
            <Link href="/register" className="px-5 py-2.5 rounded-full bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition-all shadow-lg shadow-primary-600/30 hover:shadow-primary-600/40 transform hover:-translate-y-0.5">
              免费试用
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-gray-900">
          {/* Background Gradient & Effects */}
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-gray-900/80 via-gray-900/90 to-gray-900"></div>
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-primary-600/20 rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[400px] h-[400px] bg-indigo-600/20 rounded-full blur-[80px]"></div>

          <div className="container mx-auto px-6 relative z-10">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <div className="lg:w-1/2 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-blue-200 text-xs font-medium mb-6 backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                  V2.0 全新发布，智能化再升级
                </div>
                <h1 className="text-4xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
                  驱动制造业<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">数字化转型</span> 的引擎
                </h1>
                <p className="text-lg lg:text-xl text-gray-300 mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  基于云原生多租户架构，为您提供从工单管理、生产排程到质量追溯的全链路解决方案。让数据流动起来，让决策更智能。
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <Link href="/register" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-lg transition-all shadow-xl shadow-primary-900/20 transform hover:-translate-y-1 flex items-center justify-center gap-2">
                    立即开始
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                  <Link href="/demo" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-white font-semibold text-lg transition-all backdrop-blur-sm flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    观看演示
                  </Link>
                </div>
                <div className="mt-10 flex items-center justify-center lg:justify-start gap-6 text-gray-400 text-sm">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>14天免费试用</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>无需信用卡</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>SLA 99.9%</span>
                  </div>
                </div>
              </div>
              
              {/* Hero Image / Dashboard Mockup */}
              <div className="lg:w-1/2 relative hidden lg:block">
                <div className="relative rounded-xl bg-gray-800 border border-gray-700 shadow-2xl overflow-hidden transform rotate-1 hover:rotate-0 transition-transform duration-500">
                  <div className="absolute top-0 left-0 right-0 h-8 bg-gray-900 border-b border-gray-700 flex items-center px-4 gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  </div>
                  <div className="p-1 bg-gray-900/50">
                    <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80" alt="Dashboard Preview" className="rounded-lg opacity-90" />
                  </div>
                  {/* Floating Cards */}
                  <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-lg shadow-xl border border-gray-100 animate-float">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">工单完成率</p>
                        <p className="text-lg font-bold text-gray-900">98.5%</p>
                      </div>
                    </div>
                  </div>
                  <div className="absolute -top-6 -right-6 bg-white p-4 rounded-lg shadow-xl border border-gray-100 animate-float-delayed">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">生产效率提升</p>
                        <p className="text-lg font-bold text-gray-900">+24%</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-gray-50">
          <div className="container mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-primary-600 font-semibold tracking-wide uppercase text-sm mb-3">核心能力</h2>
              <h3 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">全方位的生产管理工具箱</h3>
              <p className="text-gray-600 text-lg">
                无论您是小型车间还是大型制造企业，我们灵活的模块化设计都能满足您的独特需求。
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  title: '智能工单',
                  desc: '支持工单自动拆分、合并与流转，实时追踪生产进度，可视化看板一目了然。',
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  ),
                  color: 'blue'
                },
                {
                  title: 'APS 高级排程',
                  desc: '基于有限产能的自动排程算法，优化设备利用率，精准预测交期，快速响应插单。',
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  ),
                  color: 'purple'
                },
                {
                  title: '质量追溯',
                  desc: '从来料检验到成品出库，全流程质量数据采集，建立完整的质量档案与追溯体系。',
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                  color: 'green'
                },
                {
                  title: '外协协同',
                  desc: '打破企业围墙，与供应商实时协同，外协进度、质量透明化管理，降低供应链风险。',
                  icon: (
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  ),
                  color: 'orange'
                }
              ].map((feature, idx) => (
                <div key={idx} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-shadow border border-gray-100 group">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 bg-${feature.color}-50 text-${feature.color}-600 group-hover:scale-110 transition-transform`}>
                    {feature.icon}
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h4>
                  <p className="text-gray-600 leading-relaxed text-sm">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20 bg-gray-900 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-fixed opacity-10"></div>
          <div className="container mx-auto px-6 relative z-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { label: '注册企业', value: '500+' },
                { label: '日处理工单', value: '10k+' },
                { label: '生产效率提升', value: '35%' },
                { label: 'SLA 可用性', value: '99.9%' },
              ].map((stat, idx) => (
                <div key={idx}>
                  <div className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-2">
                    {stat.value}
                  </div>
                  <div className="text-gray-400 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-6">
            <div className="bg-gradient-to-r from-primary-600 to-indigo-700 rounded-3xl p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-72 h-72 bg-black/10 rounded-full blur-3xl"></div>
              
              <div className="relative z-10 max-w-3xl mx-auto">
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">准备好升级您的生产管理了吗？</h2>
                <p className="text-blue-100 text-lg mb-10">
                  加入数百家领先制造企业，开始您的数字化转型之旅。现在注册，立享30天全功能免费试用。
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link href="/register" className="w-full sm:w-auto px-8 py-4 bg-white text-primary-700 font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-lg">
                    免费注册
                  </Link>
                  <Link href="/contact" className="w-full sm:w-auto px-8 py-4 bg-transparent border-2 border-white/30 text-white font-bold rounded-xl hover:bg-white/10 transition-colors">
                    联系销售
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-16 border-t border-gray-800">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-gray-700 rounded flex items-center justify-center text-white font-bold text-sm">S</div>
                <span className="text-xl font-bold text-white">智能工单平台</span>
              </div>
              <p className="text-sm leading-relaxed mb-6">
                专注于离散制造行业的数字化解决方案，致力于帮助企业实现精益生产与智能制造。
              </p>
              <div className="flex space-x-4">
                {/* Social Icons */}
                <a href="#" className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary-600 hover:text-white transition-colors">
                  <span className="sr-only">WeChat</span>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8.696 15.823c0-.986.82-1.785 1.832-1.785 1.011 0 1.832.799 1.832 1.785 0 .985-.82 1.784-1.832 1.784-1.012 0-1.832-.799-1.832-1.784zm8.47-5.523c0-.986.82-1.785 1.831-1.785 1.012 0 1.832.799 1.832 1.785 0 .985-.82 1.785-1.832 1.785-1.011 0-1.831-.8-1.831-1.785zm-4.735 6.27c1.325 0 2.593-.33 3.73-1.02l2.364 1.25-.632-2.185c1.173-1.293 1.93-2.923 1.93-4.743 0-4.04-3.69-7.316-8.24-7.316-4.55 0-8.24 3.276-8.24 7.316 0 4.04 3.69 7.316 8.24 7.316.353 0 .702-.02 1.048-.057-.158.48-.255.99-.255 1.516 0 2.583 2.193 4.678 4.897 4.678.697 0 1.36-.14 1.968-.39l1.402.742-.375-1.298c1.176-1.025 1.92-2.392 1.92-3.923 0-3.085-3.076-5.586-6.87-5.586-3.795 0-6.872 2.501-6.872 5.586 0 3.084 3.077 5.586 6.872 5.586z"/></svg>
                </a>
              </div>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">产品中心</h4>
              <ul className="space-y-3 text-sm">
                <li><Link href="/workorders" className="hover:text-primary-400 transition-colors">工单管理</Link></li>
                <li><Link href="/production" className="hover:text-primary-400 transition-colors">APS 高级排程</Link></li>
                <li><Link href="/quality" className="hover:text-primary-400 transition-colors">质量追溯</Link></li>
                <li><Link href="/outsourcing" className="hover:text-primary-400 transition-colors">供应链协同</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">资源支持</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="hover:text-primary-400 transition-colors">帮助文档</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">API 开发手册</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">最佳实践案例</a></li>
                <li><a href="#" className="hover:text-primary-400 transition-colors">系统更新日志</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-6">联系我们</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  <span>contact@eposaas.com</span>
                </li>
                <li className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-gray-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                  <span>400-123-4567</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between text-xs">
            <p>© 2024 智能工单平台 (SaaS). All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition-colors">隐私政策</a>
              <a href="#" className="hover:text-white transition-colors">服务条款</a>
              <a href="#" className="hover:text-white transition-colors">Cookie设置</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
