
// ===== 1. Addition =====
function Add() {
    var texta = document.getElementById("texta").value;
    var textb = document.getElementById("textb").value;
    var result = document.getElementById("result");

    if (texta === "" || textb === "") {
        result.value = "";
        return;
    }

    result.value = Number(texta) + Number(textb);
}

// ===== 2. Subtraction =====
function dork() {
    var texta = document.getElementById("texta").value;
    var textb = document.getElementById("textb").value;
    var result = document.getElementById("result");

    if (texta === "" || textb === "") {
        result.value = "";
        return;
    }

    result.value = Number(texta) - Number(textb);
}

// ===== 3. Multiplication =====
function mul() {
    var texta = document.getElementById("texta").value;
    var textb = document.getElementById("textb").value;
    var result = document.getElementById("result");

    if (texta === "" || textb === "") {
        result.value = "";
        return;
    }

    result.value = Number(texta) * Number(textb);
}

// ===== 4. Division =====
function div() {
    var texta = document.getElementById("texta").value;
    var textb = document.getElementById("textb").value;
    var result = document.getElementById("result");

    if (texta === "" || textb === "") {
        result.value = "";
        return;
    }

    if (Number(textb) === 0) {
        result.value = "Cannot divide by zero";
        return;
    }

    result.value = Number(texta) / Number(textb);
}

// ===== 5. Clear Calculator =====
function ClearCal() {
    document.getElementById("texta").value = "";
    document.getElementById("textb").value = "";
    document.getElementById("result").value = "";
}

// ===== 6. Convert MB to Bytes =====
function Convert() {
    var mg = document.getElementById("mg").value;
    var byte = document.getElementById("byte");
    var rst = document.getElementById("rst");

    if (mg === "" || Number(mg) < 0) {
        byte.value = "";
        rst.value = "";
        return;
    }

    // 1 MB = 1,000,000 Bytes (decimal units)
    var re = Number(mg) * 1000000;

    byte.value = re;
    rst.value = re;
}

// ===== 7. Clear Converter =====
function Clear() {
    document.getElementById("mg").value = "";
    document.getElementById("byte").value = "";
    document.getElementById("rst").value = "";
}
