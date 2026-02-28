import OpenRouter from '@openrouter/sdk';
import { Composio } from '@composio/core';

const openrouter = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY!,
});

const composio = new Composio({
    apiKey: process.env.COMPOSIO_API_KEY!,
});

interface PRAnalysisRequest {
    prNumber: number;
    repoOwner: string;
    repoName: string;
    prUrl: string;
    branch: string;
}

export async function analyzePullRequest(request: PRAnalysisRequest) {
    console.log(`🔍 Analyzing PR #${request.prNumber} in ${request.repoOwner}/${request.repoName}`);

    // 1. Obtener archivos del PR usando Composio
    const prFiles = await composio.execute({
        action: 'github_list_pull_request_files',
        params: {
            owner: request.repoOwner,
            repo: request.repoName,
            pull_number: request.prNumber,
        },
    });

    // 2. Obtener diff de cada archivo
    const filesContent = await Promise.all(
        prFiles.data.slice(0, 10).map(async (file: any) => {
            return {
                filename: file.filename,
                patch: file.patch,
                additions: file.additions,
                deletions: file.deletions,
            };
        })
    );

    // 3. Analizar con LLM
    const completion = await openrouter.chat.completions.create({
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
                content: `Analiza estos cambios del PR #${request.prNumber}:\n\n${JSON.stringify(filesContent, null, 2)}`
            }
        ],
        response_format: { type: 'json_object' }
    });

    const analysis = JSON.parse(completion.choices[0].message.content || '{}');

    // 4. Comentar en el PR si hay detecciones críticas
    if (analysis.detections?.some((d: any) => d.severity === 'critical' || d.severity === 'high')) {
        await postPRComment(request, analysis);
    }

    return analysis;
}

async function postPRComment(request: PRAnalysisRequest, analysis: any) {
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

    await composio.execute({
        action: 'github_create_issue_comment',
        params: {
            owner: request.repoOwner,
            repo: request.repoName,
            issue_number: request.prNumber,
            body: comment,
        },
    });
}
