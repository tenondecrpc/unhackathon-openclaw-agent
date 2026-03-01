import dotenv from 'dotenv';
dotenv.config();

console.log('🔍 Verificando configuración del analyzer...\n');

// Simular lo que hace analyzer.ts
import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY!,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
        'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',
    }
});

console.log('✅ Configuración del cliente OpenAI:');
console.log('   API Key:', process.env.OPENROUTER_API_KEY?.substring(0, 25) + '...');
console.log('   Base URL:', (openai as any).baseURL);
console.log('   Default Headers:', (openai as any).defaultHeaders);

console.log('\n🧪 Haciendo petición de prueba...\n');

async function test() {
    try {
        const completion = await openai.chat.completions.create({
            model: 'anthropic/claude-3.5-sonnet',
            messages: [
                {
                    role: 'system',
                    content: 'Eres un experto en seguridad. Responde solo con "OPENROUTER OK"'
                },
                {
                    role: 'user',
                    content: 'Test'
                }
            ]
        });

        console.log('✅ Respuesta:', completion.choices[0].message.content);
        console.log('📊 Modelo usado:', completion.model);
        console.log('💰 Costo:', completion.usage);
        console.log('\n✨ Si ves esto en OpenRouter logs, el backend SÍ está usando OpenRouter');
    } catch (error: any) {
        console.error('❌ Error:', error.message);
    }
}

test();
