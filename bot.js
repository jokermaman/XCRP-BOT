const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent
  ]
});

const STAFF_ROLE = "Staff";
const REVIEW_CHANNEL = "apply-logs"; // create this channel

client.once('ready', () => {
  console.log(`✅ Bot ready: ${client.user.tag}`);
});

// ================= APPLY BUTTON =================
client.on('messageCreate', async message => {
  if (message.content === '!applypanel') {

    const embed = new EmbedBuilder()
      .setTitle('🎤 Apply for XCRP')
      .setDescription('Click below to start application')
      .setColor('Blue');

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('apply')
        .setLabel('🎤 Apply')
        .setStyle(ButtonStyle.Primary)
    );

    message.channel.send({ embeds: [embed], components: [row] });
  }
});

// ================= BUTTON =================
client.on('interactionCreate', async interaction => {
  if (!interaction.isButton()) return;

  // START APPLICATION
  if (interaction.customId === 'apply') {
    await interaction.reply({ content: "📩 Check your DM!", ephemeral: true });

    const user = interaction.user;

    try {
      const dm = await user.createDM();

      const questions = [
        "What is your name?",
        "What is your age?",
        "Your RP experience?",
        "Why do you want to join XCRP?"
      ];

      let answers = [];

      for (let i = 0; i < questions.length; i++) {
        await dm.send(`**Q${i+1}:** ${questions[i]}`);

        const collected = await dm.awaitMessages({
          max: 1,
          time: 60000,
          errors: ['time']
        });

        answers.push(collected.first().content);
      }

      // SEND TO REVIEW CHANNEL
      const channel = interaction.guild.channels.cache.find(c => c.name === REVIEW_CHANNEL);

      const embed = new EmbedBuilder()
        .setTitle('📋 New Application')
        .addFields(
          { name: "User", value: `${user.tag}`, inline: false },
          { name: "Name", value: answers[0] },
          { name: "Age", value: answers[1] },
          { name: "Experience", value: answers[2] },
          { name: "Reason", value: answers[3] }
        )
        .setColor('Yellow');

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`accept_${user.id}`)
          .setLabel('✅ Accept')
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId(`deny_${user.id}`)
          .setLabel('❌ Deny')
          .setStyle(ButtonStyle.Danger)
      );

      channel.send({ embeds: [embed], components: [row] });

      dm.send("✅ Application submitted!");

    } catch (err) {
      interaction.followUp({ content: "❌ Enable DM first!", ephemeral: true });
    }
  }

  // ================= ACCEPT =================
  if (interaction.customId.startsWith('accept_')) {

    if (!interaction.member.roles.cache.some(r => r.name === STAFF_ROLE)) {
      return interaction.reply({ content: "❌ Staff only!", ephemeral: true });
    }

    const userId = interaction.customId.split('_')[1];
    const member = await interaction.guild.members.fetch(userId);

    member.roles.add(interaction.guild.roles.cache.find(r => r.name === "Member"));

    member.send("✅ You have been ACCEPTED in XCRP!");
    interaction.update({ content: "✅ Accepted!", components: [] });
  }

  // ================= DENY =================
  if (interaction.customId.startsWith('deny_')) {

    if (!interaction.member.roles.cache.some(r => r.name === STAFF_ROLE)) {
      return interaction.reply({ content: "❌ Staff only!", ephemeral: true });
    }

    const userId = interaction.customId.split('_')[1];
    const member = await interaction.guild.members.fetch(userId);

    member.send("❌ You have been DENIED. Try again later.");
    interaction.update({ content: "❌ Denied!", components: [] });
  }
});

client.login('YOUR_BOT_TOKEN');