# Supermercado Tirol

Use Node.js 24 em Linux. Execute na pasta do projeto.

    npm ci
    npm run build
    read -rsp 'Senha do admin (mínimo 14 caracteres) ' senha
    printf '%s' "$senha" | node server.mjs --password
    unset senha
    npm start

Entre em /admin com o usuário admin. Para redefinir a senha, repita os comandos de senha e reinicie o processo para encerrar as sessões. PORT padrão 3000. DATA_DIR padrão data, fora de dist. Monte esse diretório em disco persistente protegido. Faça backups consistentes com a API de backup do SQLite e teste a restauração. Uma instância do servidor. Sessões e limites por IP ficam em memória. Use HTTPS=1 com TLS no proxy reverso. Configure limites por cliente no proxy e valide o IP real antes de habilitar confiança em cabeçalhos encaminhados. O limite interno agrupa clientes atrás do mesmo proxy.

Em Configurações e QR, preencha os dados verificados de cada unidade e o WhatsApp com 55 e DDD. Use fotos autorizadas em HTTPS. A campanha é textual. Vagas vêm desativadas. Imprima os QR Codes apenas no endereço definitivo. Os links apontam para a origem em uso. As fotos ilustrativas são do Unsplash (IDs 1516594798947-e65505dbb29d, 1488459716781-31db52582fe9, 1607623814075-e51df1bdc82f, 1549931319-a545dcf3bc73 e 1578916171728-46686eac8d58).

Antes do uso público, revise aviso de privacidade, canal de direitos, base legal e prazo de retenção com o responsável pela LGPD. A exclusão no painel é manual. Habilite criptografia do volume e backups. Arquivos PDF têm verificação de assinatura simples e download restrito. Adote varredura antimalware antes de abrir vagas. Mapas incorporados usam o Google. A geolocalização é calculada no navegador. Dados do painel são agregados no navegador, indicado para baixo volume. Para ampliar, implemente paginação e agregação no banco.
