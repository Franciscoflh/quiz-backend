export async function getMe(req, res) {
  try {
    return res.status(200).json({
      message: 'Usuário autenticado com sucesso.',
      user: req.user
    });
  } catch (error) {
    console.error('Erro em getMe:', error.message);
    return res.status(500).json({
      error: 'Erro interno ao buscar usuário autenticado.'
    });
  }
}