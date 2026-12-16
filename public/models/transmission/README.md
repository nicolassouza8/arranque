# Modelo de câmbio (manual × automático)

Coloque aqui os arquivos exportados do **Teachable Machine** (ou qualquer modelo TF.js `layers-model` com entrada 224×224):

```
model.json
weights.bin
metadata.json   ← precisa ter { "labels": [...] }
```

Os nomes das classes são interpretados assim:

| Classe contém… | Vira            |
|----------------|-----------------|
| `manual`       | manual          |
| `auto`         | automático      |
| qualquer outra | ignorada (ex.: `sem_cambio`, foto que não mostra o console) |

Sem esses arquivos o site funciona normalmente, e todo anúncio sai com o aviso
**"Câmbio não pode ser validado por imagem."**

## Como treinar (sem código)

1. Acesse https://teachablemachine.withgoogle.com → *Image Project* → *Standard image model*.
2. Crie 3 classes: `manual`, `automatico`, `sem_cambio`.
3. Suba fotos de console central:
   - `manual`: alavanca em H com o padrão de marchas, pedal de embreagem visível
   - `automatico`: seletor P-R-N-D, botões/rotativo, borboletas
   - `sem_cambio`: fotos externas, bancos, painel sem o console
   Quanto mais variado (modelos, luz, ângulo), melhor. Comece com ~100 por classe.
4. *Train model* → *Export model* → *Tensorflow.js* → *Download*.
5. Descompacte aqui nesta pasta e faça o deploy.

Ajuste o limiar de confiança em `src/services/container.ts` (`new TfjsDetector(url, 0.85)`).
