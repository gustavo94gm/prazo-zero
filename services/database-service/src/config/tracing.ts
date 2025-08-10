import { initTracer, JaegerTracer, TracingConfig, TracingOptions } from 'jaeger-client';
import { FORMAT_HTTP_HEADERS, Span, SpanContext } from 'opentracing';
import { loadConfig } from './config';

const config = loadConfig();

let tracer: JaegerTracer | null = null;

export function initializeTracing(): JaegerTracer | null {
  if (!config.JAEGER_ENDPOINT) {
    console.log('⚠️ Jaeger endpoint não configurado, tracing desabilitado');
    return null;
  }

  try {
    const tracingConfig: TracingConfig = {
      serviceName: config.SERVICE_NAME,
      sampler: {
        type: 'const',
        param: 1, // Sample all traces in development
      },
      reporter: {
        collectorEndpoint: config.JAEGER_ENDPOINT,
        logSpans: config.NODE_ENV === 'development',
      },
    };

    const tracingOptions: TracingOptions = {
      logger: {
        info: (msg) => console.log(`📊 Jaeger Info: ${msg}`),
        error: (msg) => console.error(`❌ Jaeger Error: ${msg}`),
      },
    };

    tracer = initTracer(tracingConfig, tracingOptions);
    console.log('✅ Jaeger tracing inicializado');
    return tracer;
  } catch (error) {
    console.error('❌ Erro ao inicializar Jaeger tracing:', error);
    return null;
  }
}

export function getTracer(): JaegerTracer | null {
  return tracer;
}

export function createSpan(operationName: string, parentSpan?: Span): Span | null {
  if (!tracer) return null;

  const spanOptions: any = {};
  if (parentSpan) {
    spanOptions.childOf = parentSpan;
  }

  return tracer.startSpan(operationName, spanOptions);
}

export function createChildSpan(operationName: string, parentContext?: SpanContext): Span | null {
  if (!tracer) return null;

  const spanOptions: any = {};
  if (parentContext) {
    spanOptions.childOf = parentContext;
  }

  return tracer.startSpan(operationName, spanOptions);
}

export function injectTracingHeaders(span: Span, headers: any = {}): any {
  if (!tracer || !span) return headers;

  try {
    tracer.inject(span, FORMAT_HTTP_HEADERS, headers);
  } catch (error) {
    console.error('❌ Erro ao injetar headers de tracing:', error);
  }

  return headers;
}

export function extractSpanContext(headers: any): SpanContext | null {
  if (!tracer) return null;

  try {
    return tracer.extract(FORMAT_HTTP_HEADERS, headers);
  } catch (error) {
    console.error('❌ Erro ao extrair contexto de tracing:', error);
    return null;
  }
}

// Graceful shutdown
export async function closeTracer(): Promise<void> {
  if (tracer) {
    try {
      await new Promise<void>((resolve, reject) => {
        tracer!.close(() => {
          console.log('✅ Jaeger tracer fechado');
          resolve();
        });
      });
    } catch (error) {
      console.error('❌ Erro ao fechar tracer:', error);
    }
  }
}
