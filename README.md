# Trocador de Abas - Extensão para Navegador

<p align="center">
  <img src="src/assets/icons/icon128.png" alt="Logo do Trocador de Abas" width="128">
</p>

<p align="center">
  <b>Uma extensão simples que alterna automaticamente entre as abas abertas e as atualiza, com opções avançadas de configuração.</b>
</p>

## Funcionalidades

*   **🔄 Troca Automática de Abas**: Percorre ciclicamente todas as abas abertas na janela atual.
*   **⚙️ Painel de Controle via Popup**: Todas as configurações são acessadas facilmente através de um popup ao clicar no ícone da extensão.
*   **▶️ Controle de Ativação**: Um interruptor simples para ligar e desligar a funcionalidade de troca de abas.
*   ** visually Indicação Visual**: O ícone da extensão exibe um ponto verde quando a troca de abas está ativa.
*   **🕒 Intervalo Configurável**: Defina o tempo (em segundos) entre cada troca de aba.
*   **🔄 Opções de Atualização**:
    *   **Atualizar página**: Habilite para forçar a atualização da página a cada ciclo.
    *   **Atualizar após intervalo**: Defina um segundo intervalo de tempo maior, fazendo com que a atualização ocorra apenas periodicamente, enquanto a troca de abas continua no ritmo principal.

## Como Usar

1.  Clique no ícone da extensão na barra de ferramentas para abrir o painel de controle.
2.  Use o interruptor **"Ativar Troca de abas"** para ligar ou desligar a extensão.
3.  Defina o **"Intervalo de troca (segundos)"** para controlar a velocidade da alternância.
4.  Para controlar a atualização de páginas:
    *   Ligue a opção **"Atualizar página"**.
    *   Se desejar, ligue a opção **"Atualizar após intervalo"** e defina um intervalo maior (em segundos) para que as atualizações sejam menos frequentes.

## Instalação

1.  Clone este repositório ou baixe o código-fonte.
2.  Abra seu navegador (Chrome, Edge, etc.) e navegue até a página de extensões (`chrome://extensions/`, `edge://extensions/`).
3.  Ative o **Modo de Desenvolvedor**.
4.  Clique em **"Carregar sem compactação"** (ou similar) e selecione a pasta do projeto.

## Compatibilidade

Esta extensão foi desenvolvida usando a API de Extensões do Chrome (Manifest V3) e é totalmente compatível com:
*   **Google Chrome**
*   **Microsoft Edge**

A compatibilidade com o **Mozilla Firefox** requer um `manifest.json` ligeiramente diferente devido às especificidades da plataforma da Mozilla. No momento, o foco principal é em navegadores baseados em Chromium.

## Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para mais detalhes.