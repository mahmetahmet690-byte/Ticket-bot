const { Client, GatewayIntentBits, Partials, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionFlagsBits } = require('discord.js');

const client = new Client({
    intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
    partials: [Partials.Channel]
});

// Güvenlik engelini aşmak için tokenı buraya gizledik, siteden bağlayacağız:
const TOKEN = process.env.BOT_TOKEN; 

client.once('ready', () => {
    console.log(`${client.user.tag} olarak giriş yapıldı!`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;

    if (message.content === '!ticket-kur') {
        if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return message.reply('Bu komutu kullanmak için Yetkili olmalısın!');
        }

        await message.delete();

        const embed = new EmbedBuilder()
            .setTitle('🎫 Destek Talebi Oluştur')
            .setDescription('Bir konuda yardıma ihtiyacınız varsa, aşağıdaki butona tıklayarak bir destek talebi açabilirsiniz.')
            .setColor('#2F3136');

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ticket_ac')
                .setLabel('Ticket Aç')
                .setEmoji('🎫')
                .setStyle(ButtonStyle.Primary)
        );

        await message.channel.send({ embeds: [embed], components: [row] });
    }
});

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isButton()) return;

    if (interaction.customId === 'ticket_ac') {
        await interaction.deferReply({ ephemeral: true });
        const kacinciTicket = Math.floor(Math.random() * 9000) + 1000;
        const kanalAdi = `ticket-${kacinciTicket}`;

        const ticketKanali = await interaction.guild.channels.create({
            name: kanalAdi,
            type: ChannelType.GuildText,
            permissionOverwrites: [
                { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
                { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] },
                { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
            ],
        });

        const embed = new EmbedBuilder()
            .setTitle(`Destek Talebi #${kacinciTicket}`)
            .setDescription(`Merhaba ${interaction.user}, biletiniz açıldı. Sorununuzu yazabilirsiniz.`)
            .setColor('#00FF00');

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('ticket_kapat')
                .setLabel('Talebi Kapat')
                .setEmoji('🔒')
                .setStyle(ButtonStyle.Danger)
        );

        await ticketKanali.send({ embeds: [embed], components: [row] });
        await interaction.editReply({ content: `Destek kanalınız oluşturuldu: ${ticketKanali}`, ephemeral: true });
    }

    if (interaction.customId === 'ticket_kapat') {
        await interaction.reply({ content: 'Bu destek talebi 5 saniye içinde kapatılıyor...' });
        setTimeout(async () => {
            try { await interaction.channel.delete(); } catch (err) { console.log(err); }
        }, 5000);
    }
});

client.login(TOKEN);
          
