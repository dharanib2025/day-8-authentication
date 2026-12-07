import {add,subtract,mul,divi,mod} from "../utils/calculator.js";

//Group realated test cases
describe("Calculator tetsing",() =>{
    //Test addition
    test("should add two numbers", () =>{
        expect(add(10,20)).toBe(30);
    });

    //Test subtraction
    test("should subtract two numbers", () =>{
        expect(subtract(20,10)).toBe(10);
    });

    test("should multiply two numbers", () =>{
        expect(mul(20,10)).toBe(200);
    });

    test("should div two numbers", () =>{
        expect(divi(20,10)).toBe(2);
    });

    test("should modulo two numbers", () =>{
        expect(mod(20,10)).toBe(0);
    });
});