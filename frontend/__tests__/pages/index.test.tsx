import { render, screen } from '@testing-library/react';
import Home from '../../pages/index';

describe('Home Page', () => {
  test('renders the page title', () => {
    render(<Home />);
    const titles = screen.getAllByText('智能工单平台');
    expect(titles.length).toBeGreaterThan(0);
  });

  test('renders the hero section', () => {
    render(<Home />);
    const heroDescription = screen.getByText(/基于SaaS的多租户架构解决方案/);
    expect(heroDescription).toBeInTheDocument();
  });

  test('renders login and register buttons', () => {
    render(<Home />);
    const loginButton = screen.getByText('登录');
    const registerButton = screen.getByText('注册');
    expect(loginButton).toBeInTheDocument();
    expect(registerButton).toBeInTheDocument();
  });

  test('renders platform features', () => {
    render(<Home />);
    const featuresTitle = screen.getByText('平台特性');
    const multiTenantFeature = screen.getByText('多租户架构');
    const modularFeature = screen.getByText('模块化设计');
    const subscriptionFeature = screen.getByText('订阅计费');
    expect(featuresTitle).toBeInTheDocument();
    expect(multiTenantFeature).toBeInTheDocument();
    expect(modularFeature).toBeInTheDocument();
    expect(subscriptionFeature).toBeInTheDocument();
  });

  test('renders customer testimonial', () => {
    render(<Home />);
    const testimonialTitle = screen.getByText('客户评价');
    const customerName = screen.getByText('阿里巴巴集团');
    expect(testimonialTitle).toBeInTheDocument();
    expect(customerName).toBeInTheDocument();
  });

  test('renders footer', () => {
    render(<Home />);
    const copyright = screen.getByText(/© 2024 智能工单平台. 保留所有权利./);
    expect(copyright).toBeInTheDocument();
  });
});
