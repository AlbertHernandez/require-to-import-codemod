const fs = require('fs');
const path = require('path');
const { readFile, writeFile } = require('fs/promises');
const express = require('express');

// Dynamic requires should stay unchanged
const dynamicModule = require(moduleName);
