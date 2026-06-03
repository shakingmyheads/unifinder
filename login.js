// Espera o formulário ser enviado
document.getElementById('formLogin').addEventListener('submit', async function(e) {

    // Impede o recarregamento padrão da página
    e.preventDefault();

    // Obtém os valores digitados pelo usuário
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;

    // Tenta realizar login no Supabase
    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: senha
    });

    // Se ocorrer erro
    if (error) {
        alert('Email ou senha inválidos!');
        return;
    }


    // Redireciona para o feed
    window.location.href = 'feed.html';
});