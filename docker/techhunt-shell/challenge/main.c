#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

// gets() was dropped from <stdio.h> in C11 and modern glibc no longer
// declares it (though the symbol is still linkable) — this challenge is
// intentionally built around its classic unbounded-read overflow, so
// declare it explicitly rather than switching to a "safer" input function.
extern char *gets(char *s);

// Disable modern protections for easier exploitation
#pragma GCC push_options
#pragma GCC optimize ("O0")

// Hidden functions that reveal the flag when called
// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void boundaries() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call boundaries_impl\n" // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void boundaries_impl() {
    printf("Lines blur when you stare at them too long...\n");
    printf("But you've crossed the first boundary.\n");
    printf("Letter: d\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void lines() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call lines_impl\n"     // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void lines_impl() {
    printf("Safety is only a word people use to calm themselves...\n");
    printf("The lines are breaking down.\n");
    printf("Letter: i\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void traces() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call traces_impl\n"    // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void traces_impl() {
    printf("A name where it didn't belong...\n");
    printf("Hidden traces reveal themselves.\n");
    printf("Letter: s\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void fractures() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call fractures_impl\n" // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void fractures_impl() {
    printf("Small things spread... they always spread...\n");
    printf("Following fractures in the code.\n");
    printf("Letter: i\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void memories() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call memories_impl\n"  // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void memories_impl() {
    printf("Thoughts that don't stay where they should...\n");
    printf("Memories spilling into forbidden places.\n");
    printf("Letter: n\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void waiting() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call waiting_impl\n"   // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void waiting_impl() {
    printf("Can't tell if I'm following her across those fractures...\n");
    printf("She's been waiting for me on the other side.\n");
    printf("Letter: h\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void touch() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call touch_impl\n"     // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void touch_impl() {
    printf("Memories spilling into places they were never meant to touch...\n");
    printf("The boundaries grow thin.\n");
    printf("Letter: i\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void belong() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call belong_impl\n"    // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void belong_impl() {
    printf("A name where it didn't belong...\n");
    printf("Finding what doesn't belong.\n");
    printf("Letter: b\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void hidden() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call hidden_impl\n"    // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void hidden_impl() {
    printf("A trace hidden inside another...\n");
    printf("The hidden becomes visible.\n");
    printf("Letter: i\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void things() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call things_impl\n"    // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void things_impl() {
    printf("Small things, but they spread...\n");
    printf("Little things matter.\n");
    printf("Letter: t\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void feel() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call feel_impl\n"      // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void feel_impl() {
    printf("Now I feel it in myself...\n");
    printf("The feeling spreads.\n");
    printf("Letter: i\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void stay() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call stay_impl\n"      // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void stay_impl() {
    printf("Thoughts that don't stay where they should...\n");
    printf("Nothing stays contained.\n");
    printf("Letter: o\n");
    fflush(stdout);
}

// Wrapper to fix stack alignment - call this from buffer overflow
__attribute__((naked)) void tell() {
    __asm__(
        "push %rbp\n"           // Set up stack frame
        "mov %rsp, %rbp\n"
        "and $-16, %rsp\n"      // Align stack to 16 bytes
        "call tell_impl\n"      // Call the actual function
        "leave\n"               // Restore stack
        "ret\n"
    );
}

// The actual implementation
void tell_impl() {
    printf("I can't tell if I'm following her...\n");
    printf("The truth becomes unclear.\n");
    printf("Letter: n\n");
    fflush(stdout);
}

// Vulnerable function with buffer overflow - optimized for easy exploitation
void blur() {
    // Very small buffer to make overflow easier
    char buffer[16];

    printf("\n=== When Boundaries Break ===\n");
    printf("They told me the lines would keep me safe...\n");
    printf("Enter your thoughts: ");

    // Multiple vulnerable functions for easier exploitation
    gets(buffer);  // Classic buffer overflow

    printf("You entered: %s\n", buffer);
    printf("But boundaries exist for a reason...\n");
}

// Decoy function
void calm() {
    printf("Safety is only a word people use to calm themselves...\n");
    printf("Nothing to see here.\n");
}

int main() {
    // Disable buffering for immediate output
    setbuf(stdout, NULL);
    setbuf(stderr, NULL);

    printf("Welcome to the boundary experiment.\n");
    printf("Some thoughts are meant to stay contained...\n");

    blur();

    printf("\nThe lines held. This time.\n");
    return 0;
}
