export type UiTwoFactorStep = 1 | 2 | 3;

export interface UiTwoFactorSetupTexts {
  passwordTitle: string;
  passwordDescription: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  passwordRequired: string;
  next: string;
  validating: string;

  codeTitle: string;
  scanStep: string;
  scanTitle: string;
  scanDescription: string;
  qrCodeAlt: string;
  recoveryCodeLabel: string;
  copy: string;
  copied: string;
  verifyStep: string;
  verifyTitle: string;
  verifyDescription: string;
  verifyLabel: string;
  back: string;
  send: string;
  sending: string;

  successTitle: string;
  successDescription: string;
  finish: string;
}

export const UI_TWO_FACTOR_SETUP_TEXTS: UiTwoFactorSetupTexts = {
  passwordTitle: 'Ativação da autenticação de dois fatores',
  passwordDescription: 'Para ativar a autenticação de dois fatores, confirme a sua senha.',
  passwordLabel: 'Senha',
  passwordPlaceholder: 'Digite sua senha',
  passwordRequired: 'Valor obrigatório',
  next: 'Próximo',
  validating: 'Validando...',

  codeTitle: 'Configurar aplicativo autenticador',
  scanStep: 'Etapa 1',
  scanTitle: 'Escaneie o QR Code',
  scanDescription: 'Escaneie o QR Code com o seu aplicativo autenticador para gerar o código 2FA.',
  qrCodeAlt: 'QR Code para configurar o aplicativo autenticador',
  recoveryCodeLabel: 'Código de recuperação',
  copy: 'Copiar código',
  copied: 'Copiado!',
  verifyStep: 'Etapa 2',
  verifyTitle: 'Verificação do código',
  verifyDescription: 'Digite abaixo o código de 6 dígitos gerado pelo seu aplicativo autenticador.',
  verifyLabel: 'Código de verificação',
  back: 'Voltar',
  send: 'Enviar',
  sending: 'Enviando...',

  successTitle: 'Autenticação ativada',
  successDescription:
    'Sua autenticação em 2 fatores foi ativada com sucesso. Agora você pode usar o código gerado pelo aplicativo autenticador para acessar sua conta com segurança.',
  finish: 'Finalizar',
};
