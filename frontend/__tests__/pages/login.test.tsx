import { render, screen, fireEvent } from '@testing-library/react';
import Login from '../../pages/login';

describe('Login Page', () => {
  test('renders the login form', () => {
    render(<Login />);
    const title = screen.getByText('登录您的账号');
    const emailInput = screen.getByLabelText('邮箱地址');
    const passwordInput = screen.getByLabelText('密码');
    const loginButton = screen.getByText('登录');
    expect(title).toBeInTheDocument();
    expect(emailInput).toBeInTheDocument();
    expect(passwordInput).toBeInTheDocument();
    expect(loginButton).toBeInTheDocument();
  });

  test('validates form inputs', () => {
    render(<Login />);
    const loginButton = screen.getByText('登录');
    fireEvent.click(loginButton);
    const emailInput = screen.getByLabelText('邮箱地址');
    const passwordInput = screen.getByLabelText('密码');
    expect(emailInput).toBeInvalid();
    expect(passwordInput).toBeInvalid();
  });

  test('renders forgot password link', () => {
    render(<Login />);
    const forgotPasswordLink = screen.getByText('忘记密码?');
    expect(forgotPasswordLink).toBeInTheDocument();
  });

  test('renders register link', () => {
    render(<Login />);
    const registerLink = screen.getByText('立即注册');
    expect(registerLink).toBeInTheDocument();
  });

  test('renders social login buttons', () => {
    render(<Login />);
    const socialLoginText = screen.getByText('或使用以下方式登录');
    expect(socialLoginText).toBeInTheDocument();
  });
});
