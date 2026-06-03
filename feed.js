/**
 * feed.js
 *
 * Responsável por:
 * - Verificar login
 * - Carregar posts
 * - Abrir e fechar modal
 * - Criar novos posts
 */

// Aguarda a página carregar
document.addEventListener('DOMContentLoaded', async () => {

    // Verifica se existe usuário logado
    await verificarUsuario();

    // Carrega os posts do banco
    await carregarPosts();

    // Configura os eventos do modal
    configurarModal();

    const btnLogout =
    document.getElementById('btnLogout');

if (btnLogout) {

    btnLogout.addEventListener(
        'click',
        logout
    );
}

});


/**
 * Verifica se existe uma sessão ativa
 */
async function verificarUsuario() {

    const { data } =
        await supabaseClient.auth.getSession();

    if (!data.session) {

        alert('Faça login primeiro.');

        window.location.href =
            'login.html';
    }
}


/**
 * Busca todos os posts e exibe no feed
 */
async function carregarPosts() {

    const feed =
        document.getElementById('feedPosts');

    const mensagemVazia =
        document.getElementById('mensagemVazia');

    const { data, error } =
        await supabaseClient
            .from('posts')
            .select('*')
            .order('criado_em', {
                ascending: false
            });

    if (error) {

        console.error(error);

        alert('Erro ao carregar posts.');

        return;
    }

    // Limpa o feed
    feed.innerHTML = '';

    // Caso não existam posts
    if (data.length === 0) {

        feed.innerHTML = `
        <div class="empty-message">
            <p>Nenhum post por enquanto.</p>
        </div>
    `;

        return;
    }

    // Obtém usuário logado
    const { data: usuarioData } =
        await supabaseClient.auth.getUser();

    const usuarioAtual =
        usuarioData.user;

        const { data: perfil } =
    await supabaseClient
        .from('usuarios')
        .select('role')
        .eq('id', usuarioAtual.id)
        .single();

const ehAdmin =
    perfil?.role === 'admin';

    // Cria um card para cada post
    data.forEach(post => {

        const ehDono =
    usuarioAtual.id === post.usuario_id;

const podeExcluir =
    ehDono || ehAdmin;

        const card =
            document.createElement('div');

        card.classList.add('post-card');

        const data =
    new Date(post.criado_em);

card.innerHTML = `
    
        <div class="autor-post">
            ${post.usuario_nome}
        </div>

        ${
            post.imagem_url
                ? `<img
                    src="${post.imagem_url}"
                    alt="${post.nome_item}"
                    class="imagem-post"
                >`
                : ''
        }

    <h3>${post.nome_item}</h3>

    <p>${post.descricao}</p>

    <small>
        ${data.toLocaleString('pt-BR')}
    </small>

    ${
    podeExcluir
        ? `
            <button
                class="btn-excluir"
                data-id="${post.id}">
                Excluir anúncio
            </button>
          `
        : ''
}

`;

        feed.appendChild(card);

        const btnExcluir =
            card.querySelector('.btn-excluir');

        if (btnExcluir) {

            btnExcluir.addEventListener(
                'click',
                async () => {

                    const confirmar =
                        confirm(
                            'Tem certeza que deseja remover este anúncio?'
                        );

                    if (!confirmar) return;

                    const { error } =
                        await supabaseClient
                            .from('posts')
                            .delete()
                            .eq('id', post.id);

                    if (error) {

                        console.error(error);

                        alert(
                            'Erro ao excluir anúncio.'
                        );

                        return;
                    }

                    await carregarPosts();

                }
            );

        }

    });

}


/**
 * Configura todos os eventos do modal
 */
function configurarModal() {

    const btnCriar =
        document.querySelector('.btn-criar-post');

    const modal =
        document.getElementById('modalPost');

    const overlay =
        document.getElementById('modalOverlay');

    const btnFechar =
        document.querySelector('.modal-fechar');

    const btnPublicar =
        document.querySelector('.btn-publicar');

    const placeholderImagem =
        document.getElementById('placeholderImagem');


    /**
     * Abre o modal
     */
    function abrirModal() {

        modal.style.display = 'flex';

        overlay.style.display = 'block';

        document.body.style.overflow =
            'hidden';
    }


    /**
     * Fecha o modal
     */
    function fecharModal() {

        modal.style.display = 'none';

        overlay.style.display = 'none';

        document.body.style.overflow =
            '';

        limparCampos();
    }


    /**
     * Limpa os campos do formulário
     */
    function limparCampos() {

        document.getElementById('nomeItem').value =
            '';

        document.getElementById('descricaoItem').value =
            '';
    }


    /**
     * Publica um novo post
     */
    async function publicarPost() {

        const nome =
            document
                .getElementById('nomeItem')
                .value
                .trim();

        const descricao =
            document
                .getElementById('descricaoItem')
                .value
                .trim();

        let imagemUrl = null;

        const arquivo =
            inputImagem.files[0];

        if (arquivo) {

    // Nome único para evitar conflitos
    const nomeArquivo =
        `${Date.now()}-${arquivo.name}`;

    const { error: uploadError } =
        await supabaseClient.storage
            .from('posts')
            .upload(
                nomeArquivo,
                arquivo
            );

    if (uploadError) {

        console.error(uploadError);

        alert(
            'Erro ao enviar imagem.'
        );

        return;
    }

    const { data: urlData } =
        supabaseClient.storage
            .from('posts')
            .getPublicUrl(
                nomeArquivo
            );

    imagemUrl =
        urlData.publicUrl;
}

        // Validação
        if (!nome || !descricao) {

            alert(
                'Preencha o nome e a descrição.'
            );

            return;
        }

        // Obtém usuário logado
        const { data: usuarioData } =
            await supabaseClient.auth.getUser();

        const usuario =
            usuarioData.user;

        // Salva no banco
        const { error } =
            await supabaseClient
                .from('posts')
                .insert({
                    nome_item: nome,
                    descricao: descricao,
                    imagem_url: imagemUrl,
                    usuario_id: usuario.id,
                    usuario_nome: usuario.user_metadata.username
                });

        if (error) {

            console.error(error);

            alert(
                'Erro ao publicar.'
            );

            return;
        }


        // Atualiza feed
        await carregarPosts();

        // Fecha modal
        fecharModal();
    }


    // Botão "+"
    btnCriar?.addEventListener(
        'click',
        abrirModal
    );

    // Botão X
    btnFechar?.addEventListener(
        'click',
        fecharModal
    );

    // Clique no fundo escuro
    overlay?.addEventListener(
        'click',
        fecharModal
    );

    // Placeholder de imagem

placeholderImagem?.addEventListener(
    'click',
    () => {

        inputImagem.click();

    }
);

const inputImagem =
    document.getElementById('imagemItem');

inputImagem?.addEventListener(
    'change',
    () => {

        if (inputImagem.files.length > 0) {

            placeholderImagem.innerHTML =
                `<span>${inputImagem.files[0].name}</span>`;
        }

    }
);

    // Botão publicar
    btnPublicar?.addEventListener(
        'click',
        publicarPost
    );
}



/**
 * Faz logout do usuário
 */
async function logout() {

    const { error } =
        await supabaseClient.auth.signOut();

    if (error) {

        console.error(error);

        alert('Erro ao sair.');

        return;
    }

    window.location.href =
        'login.html';
}