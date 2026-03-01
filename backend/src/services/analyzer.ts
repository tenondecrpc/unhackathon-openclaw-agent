import OpenAI from 'openai';
import { Octokit } from '@octokit/rest';

// Lazy initialization para asegurar que las variables de entorno estén cargadas
let openai: OpenAI;
let octokit: Octokit;

function getOpenAI() {
    if (!openai) {
        openai = new OpenAI({
            apiKey: process.env.OPENROUTER_API_KEY!,
            baseURL: 'https://openrouter.ai/api/v1',
            defaultHeaders: {
                'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000',
            }
        });
    }
    return openai;
}

function getOctokit() {
    if (!octokit) {
        octokit = new Octokit({
            auth: process.env.GITHUB_TOKEN,
        });
    }
    return octokit;
}

interface PRAnalysisRequest {
    prNumber: number;
    repoOwner: string;
    repoName: string;
    prUrl: string;
    branch: string;
}

export async function analyzePullRequest(request: PRAnalysisRequest) {
    const startTime = Date.now();
    console.log(`\n⏱️  [${new Date().toISOString()}] INICIO - Analizando PR #${request.prNumber}`);
    console.log(`🔍 Analyzing PR #${request.prNumber} in ${request.repoOwner}/${request.repoName}`);

    try {
        // Obtener archivos del PR usando Octokit
        const fetchStart = Date.now();
        const prFiles = await getPRFiles(request);
        const fetchTime = ((Date.now() - fetchStart) / 1000).toFixed(2);
        console.log(`📁 Archivos obtenidos en ${fetchTime}s (${prFiles.length} archivos)`);

        // Analizar con LLM
        const llmStart = Date.now();
        const analysis = await analyzeWithLLM(request, prFiles);
        const llmTime = ((Date.now() - llmStart) / 1000).toFixed(2);
        console.log(`🤖 Análisis LLM completado en ${llmTime}s`);

        // Log detallado del resultado del análisis
        console.log('\n' + '='.repeat(80));
        console.log(`📊 RESULTADO DEL ANÁLISIS - PR #${request.prNumber}`);
        console.log('='.repeat(80));
        console.log(`\n📝 Resumen: ${analysis.summary}\n`);

        if (analysis.detections && analysis.detections.length > 0) {
            console.log(`🔍 Total de detecciones: ${analysis.detections.length}\n`);

            analysis.detections.forEach((detection: any, index: number) => {
                console.log(`\n${index + 1}. [${detection.severity.toUpperCase()}] ${detection.category}`);
                console.log(`   📄 Archivo: ${detection.file}${detection.line ? ` (línea ${detection.line})` : ''}`);
                console.log(`   ⚠️  Problema: ${detection.description}`);
                console.log(`   💡 Recomendación: ${detection.recommendation}`);
            });

            // Resumen por severidad
            const bySeverity = analysis.detections.reduce((acc: any, d: any) => {
                acc[d.severity] = (acc[d.severity] || 0) + 1;
                return acc;
            }, {});

            console.log('\n' + '-'.repeat(80));
            console.log('📈 Resumen por severidad:');
            Object.entries(bySeverity).forEach(([severity, count]) => {
                const emoji = severity === 'critical' ? '🔴' : severity === 'high' ? '🟠' : severity === 'medium' ? '🟡' : '🟢';
                console.log(`   ${emoji} ${severity}: ${count}`);
            });
        } else {
            console.log('✅ No se encontraron problemas de seguridad');
        }

        console.log('\n' + '='.repeat(80) + '\n');

        // Si hay detecciones críticas, comentar en el PR
        if (analysis.detections?.some((d: any) => d.severity === 'critical' || d.severity === 'high')) {
            const commentStart = Date.now();
            console.log(`💬 Publicando comentario en PR #${request.prNumber}...`);
            await postPRComment(request, analysis);
            const commentTime = ((Date.now() - commentStart) / 1000).toFixed(2);
            console.log(`✅ Comentario publicado en ${commentTime}s`);
        }

        const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
        console.log(`\n⏱️  [${new Date().toISOString()}] FIN - Tiempo total: ${totalTime}s\n`);

        return analysis;
    } catch (error) {
        const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);
        console.error(`❌ Error analyzing PR (después de ${totalTime}s):`, error);
        return {
            detections: [],
            summary: 'Error during analysis'
        };
    }
}

async function getPRFiles(request: PRAnalysisRequest) {
    try {
        const octokitClient = getOctokit();
        const { data: files } = await octokitClient.pulls.listFiles({
            owner: request.repoOwner,
            repo: request.repoName,
            pull_number: request.prNumber,
        });

        // Obtener contenido de archivos modificados
        const filesWithContent = await Promise.all(
            files.slice(0, 10).map(async (file) => { // Limitar a 10 archivos
                try {
                    if (file.status !== 'removed' && file.patch) {
                        return {
                            filename: file.filename,
                            status: file.status,
                            additions: file.additions,
                            deletions: file.deletions,
                            changes: file.changes,
                            patch: file.patch,
                        };
                    }
                } catch (error) {
                    console.error(`Error fetching file ${file.filename}:`, error);
                }
                return null;
            })
        );

        return filesWithContent.filter(f => f !== null);
    } catch (error) {
        console.error('Error fetching PR files:', error);
        return [];
    }
}

async function analyzeWithLLM(request: PRAnalysisRequest, prFiles: any[]) {
    const openaiClient = getOpenAI();
    const completion = await openaiClient.chat.completions.create({
        model: 'anthropic/claude-3.5-sonnet',
        messages: [
            {
                role: 'system',
                content: `Eres un experto en seguridad de aplicaciones. Analiza los cambios en el código y detecta:
- Vulnerabilidades de seguridad (SQL injection, XSS, CSRF, etc.)
- Secretos hardcodeados (API keys, passwords)
- Dependencias vulnerables
- Malas prácticas de seguridad
- Problemas de autenticación/autorización

Responde en formato JSON con esta estructura:
{
  "detections": [
    {
      "severity": "critical|high|medium|low",
      "category": "security|secrets|dependencies|best-practices",
      "description": "descripción del problema",
      "file": "nombre del archivo",
      "line": número de línea (si aplica),
      "recommendation": "cómo solucionarlo"
    }
  ],
  "summary": "resumen general del análisis"
}`
            },
            {
                role: 'user',
                content: `Analiza este Pull Request:
- Repositorio: ${request.repoOwner}/${request.repoName}
- PR #${request.prNumber}
- Branch: ${request.branch}
- URL: ${request.prUrl}

Archivos modificados (${prFiles.length}):
${prFiles.map(f => `
Archivo: ${f.filename} (${f.status})
Cambios: +${f.additions} -${f.deletions}
Diff:
${f.patch}
`).join('\n---\n')}

Analiza estos cambios y detecta problemas de seguridad.`
            }
        ],
        response_format: { type: 'json_object' }
    });

    try {
        const content = completion.choices[0].message.content || '{"detections":[],"summary":"No issues found"}';
        // Limpiar caracteres de control que pueden romper el JSON
        const cleanContent = content.replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
        return JSON.parse(cleanContent);
    } catch (error) {
        console.error('Error parsing LLM response:', error);
        console.error('Raw content:', completion.choices[0].message.content?.substring(0, 500));
        return {
            detections: [],
            summary: 'Error parsing analysis results'
        };
    }
}

async function postPRComment(request: PRAnalysisRequest, analysis: any) {
    try {
        const octokitClient = getOctokit();
        const criticalIssues = analysis.detections.filter(
            (d: any) => d.severity === 'critical' || d.severity === 'high'
        );

        const comment = `## 🔒 Security Analysis Results

${analysis.summary}

### Critical/High Severity Issues Found: ${criticalIssues.length}

${criticalIssues.map((issue: any, i: number) => `
${i + 1}. **${issue.severity.toUpperCase()}** - ${issue.category}
   - File: \`${issue.file}\`${issue.line ? ` (line ${issue.line})` : ''}
   - ${issue.description}
   - 💡 Recommendation: ${issue.recommendation}
`).join('\n')}

---
*Automated security analysis by DevSecOps Agent*`;

        await octokitClient.issues.createComment({
            owner: request.repoOwner,
            repo: request.repoName,
            issue_number: request.prNumber,
            body: comment,
        });

        console.log(`✅ Comment posted on PR #${request.prNumber}`);
    } catch (error) {
        console.error('Error posting PR comment:', error);
    }
}
