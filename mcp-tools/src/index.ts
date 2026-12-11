import { app } from '@azure/functions';
import { initializeTelemetry } from './telemetry';

initializeTelemetry();

app.setup({
    enableHttpStream: true,
});

// Import functions to register them
import './functions/helloMcpTool';
import './functions/todoMcpTool';
