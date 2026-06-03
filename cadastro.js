// Aguarda o carregamento completo do DOM
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('formCadastro');

    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        // Captura os valores dos campos
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const senha = document.getElementById('senha').value;

        // Validação simples (garantir que username não está vazio)
        if (!username) {
            alert('Por favor, preencha o nome de usuário.');
            return;
        }

        // Chama o cadastro do Supabase incluindo os metadados (user_metadata)
        // A propriedade 'data' pode ser usada para guardar informações extras como o username
        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: senha,
            options: {
                data: {
                    username: username,   // Salva o username nos metadados do usuário
                }
            }
        });

        if (error) {
            alert('Erro no cadastro: ' + error.message);
            return;
        }

        // Salva informações extras na tabela usuarios
const { error: perfilError } =
    await supabaseClient
        .from('usuarios')
        .insert({
            id: data.user.id,
            username: username,
            role: 'user'
        });

if (perfilError) {
    console.error(perfilError);
    alert('Erro ao criar perfil.');
    return;
}

        
        // Redireciona para a página de login
        window.location.href = 'login.html';
    });
});