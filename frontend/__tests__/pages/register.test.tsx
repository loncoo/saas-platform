import { render, screen, fireEvent } from '@testing-library/react';
import Register from '../../pages/register';

describe('Register Page', () => {
  test('renders the register form', () => {
    render(<Register />);
    const title = screen.getByText('创建新账号');
    const nameInput = screen.getByLabelText('姓名');
    const emailInput = screen.getByLabelText('邮箱地址');
    const passwordInput = screen.getByLabelText('密码');
    const confirmPasswordInput = screen.getByLabelText('确认密码');
    const registerButton = screen.getByText('注册');
    expect(title).toBeInTheDocument();
    expect(nameInput).toBeInTheDocument();
    expect(emailInput).toBeInTheDocument();
    expect(passwordInput).toBeInTheDocument();
    expect(confirmPasswordInput).toBeInTheDocument();
    expect(registerButton).toBeInTheDocument();
  });

  test('validates form inputs', () => {
    render(<Register />);
    const registerButton = screen.getByText('注册');
    fireEvent.click(registerButton);
    const nameInput = screen.getByLabelText('姓名');
    const emailInput = screen.getByLabelText('邮箱地址');
    const passwordInput = screen.getByLabelText('密码');
    const confirmPasswordInput = screen.getByLabelText('确认密码');
    expect(nameInput).toBeInvalid();
    expect(emailInput).toBeInvalid();
    expect(passwordInput).toBeInvalid();
    expect(confirmPasswordInput).toBeInvalid();
  });

  test('renders terms and conditions checkbox', () => {
    render(<Register />);
    const termsCheckbox = screen.getByLabelText(/我同意服务条款和隐私政策/);
    expect(termsCheckbox).toBeInTheDocument();
  });

  test('renders login link', () => {
    render(<Register />);
    const loginLink = screen.getByText('立即登录');
    expect(loginLink).toBeInTheDocument();
  });
});
